import { CLEAR_COOKIE, isSameSite, isSignedIn, passwordReady, signIn } from '../../server/auth.js';
import { json, readLimited } from '../../server/http.js';
import { getStore } from '../../server/store.js';

const MAX_BYTES = 2 * 1024;

export function GET(request: Request): Response {
  return json({ signedIn: isSignedIn(request), passwordReady: passwordReady(), storageReady: getStore() !== null });
}

export async function POST(request: Request): Promise<Response> {
  if (!isSameSite(request)) return json({ error: 'forbidden' }, 403);
  let password: unknown;
  try {
    const body = await readLimited(request, MAX_BYTES);
    password = (JSON.parse(new TextDecoder().decode(body ?? new Uint8Array())) as { password?: unknown }).password;
  } catch {
    return json({ error: 'invalid' }, 400);
  }
  const result = await signIn(request, password);
  if ('error' in result) return json({ error: result.error }, { wrong: 401, wait: 429, not_ready: 503 }[result.error]);
  return json({ signedIn: true }, 200, { 'Set-Cookie': result.cookie });
}

export function DELETE(request: Request): Response {
  if (!isSameSite(request)) return json({ error: 'forbidden' }, 403);
  return json({ signedIn: false }, 200, { 'Set-Cookie': CLEAR_COOKIE });
}
