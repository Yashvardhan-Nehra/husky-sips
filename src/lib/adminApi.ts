import type { SiteContent } from '@/config/content';

export interface Session {
  signedIn: boolean;
  passwordReady: boolean;
  storageReady: boolean;
}

/** `code` is the short error name sent by the functions in /api. */
export class AdminError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/${path}`, init);
  } catch {
    throw new AdminError('offline');
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new AdminError('no_api'); // hosted without the /api functions
  }
  if (!res.ok) throw new AdminError((body as { error?: string }).error ?? 'unknown');
  return body as T;
}

const asJson = (method: string, body: unknown): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const getSession = () => call<Session>('session');
export const signIn = (password: string) => call('session', asJson('POST', { password }));
export const signOut = () => call('session', { method: 'DELETE' });
export const readContent = () => call<{ content: SiteContent }>('content').then((r) => r.content);
export const saveContent = (content: SiteContent) => call<{ content: SiteContent }>('content', asJson('PUT', content)).then((r) => r.content);
export const uploadPhoto = (photo: Blob) => call<{ url: string }>('photo', { method: 'POST', headers: { 'Content-Type': photo.type }, body: photo }).then((r) => r.url);

const MESSAGES: Record<string, string> = {
  wrong: 'That password is not right.',
  wait: 'Too many tries. Wait 15 minutes, then try again.',
  not_ready: 'The admin password has not been set up yet.',
  signed_out: 'You have been signed out. Sign in again; your changes are still here.',
  no_storage: 'Photo storage has not been set up yet.',
  storage_failed: 'The storage did not answer. Nothing was saved. Try again in a minute.',
  too_large: 'That photo is too large. Try a smaller one.',
  not_a_photo: 'That file is not a photo we can use. Try a JPG, PNG or WebP.',
  offline: 'No connection. Check your internet and try again.',
  no_api: 'The admin service is not running here.',
};

export function adminMessage(error: unknown): string {
  return (error instanceof AdminError && MESSAGES[error.code]) || 'Something went wrong. Try again.';
}
