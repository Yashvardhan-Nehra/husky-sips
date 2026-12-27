import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { json } from './http.js';

/**
 * One owner, one password. ADMIN_PASSWORD lives only in the hosting settings, never in the code.
 * Signing in sets a signed cookie that page scripts cannot read. Changing the password signs
 * everyone out, because the signing key is made from it.
 */
export const MIN_PASSWORD_LENGTH = 12;
const COOKIE = 'hs_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const MAX_FAILURES = 8;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;
const FAILURE_DELAY_MS = 700;

const failures = new Map<string, { count: number; until: number }>();
const keys = new Map<string, Buffer>();

function password(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length >= MIN_PASSWORD_LENGTH ? p : null;
}
export function passwordReady(): boolean {
  return password() !== null;
}

function sessionKey(p: string): Buffer {
  let key = keys.get(p);
  if (!key) keys.set(p, (key = scryptSync(p, 'huskysips-admin-session', 32)));
  return key;
}
function sign(expires: string, p: string): Buffer {
  return createHmac('sha256', sessionKey(p)).update(expires).digest();
}
function cookie(value: string, maxAge: number): string {
  return `${COOKIE}=${value}; Path=/api/admin; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;
}
export const CLEAR_COOKIE = cookie('', 0);

export function isSignedIn(request: Request, now = Date.now()): boolean {
  const p = password();
  const value = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([\\w-]+)`).exec(request.headers.get('cookie') ?? '');
  if (!p || !value) return false;
  const given = Buffer.from(value[2]!, 'base64url');
  const wanted = sign(value[1]!, p);
  return given.length === wanted.length && timingSafeEqual(given, wanted) && Number(value[1]) > now;
}

/** Changes must come from a page on this site, not from a form or script elsewhere. */
export function isSameSite(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host') ?? new URL(request.url).host;
  try {
    return origin !== null && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Reply to send when a request may not continue, or null when it may. */
export function refuse(request: Request): Response | null {
  if (request.method !== 'GET' && !isSameSite(request)) return json({ error: 'forbidden' }, 403);
  return isSignedIn(request) ? null : json({ error: 'signed_out' }, 401);
}

/** Session cookie for the right password; otherwise why not. */
export async function signIn(request: Request, given: unknown, now = Date.now()): Promise<{ cookie: string } | { error: 'wrong' | 'wait' | 'not_ready' }> {
  const p = password();
  if (!p) return { error: 'not_ready' };
  const who = request.headers.get('x-real-ip') ?? 'unknown';
  const past = failures.get(who);
  if (past && past.until <= now) failures.delete(who);
  else if (past && past.count >= MAX_FAILURES) return { error: 'wait' };

  const ok = typeof given === 'string' && given.length <= 200 && timingSafeEqual(scryptSync(given, 'huskysips-admin-login', 32), scryptSync(p, 'huskysips-admin-login', 32));
  if (!ok) {
    failures.set(who, { count: (failures.get(who)?.count ?? 0) + 1, until: now + FAILURE_WINDOW_MS });
    await new Promise((r) => setTimeout(r, FAILURE_DELAY_MS));
    return { error: 'wrong' };
  }
  failures.delete(who);
  const expires = String(now + SESSION_SECONDS * 1000);
  return { cookie: cookie(`${expires}.${sign(expires, p).toString('base64url')}`, SESSION_SECONDS) };
}
