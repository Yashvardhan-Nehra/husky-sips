import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Store } from '../../server/store';

const store = { readContent: vi.fn(), writeContent: vi.fn(), savePhoto: vi.fn() } satisfies Store;
vi.mock('../../server/store', () => ({ getStore: () => store }));

const session = await import('../../api/admin/session');
const content = await import('../../api/admin/content');
const photo = await import('../../api/admin/photo');
const { GET: publicGet } = await import('../../api/content');
const { isSignedIn, signIn } = await import('../../server/auth');

const SITE = 'https://site.example';
const PASSWORD = 'correct horse battery';
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5, 6, 7, 8]);

function request(path: string, init: { method?: string; body?: BodyInit; cookie?: string; origin?: string | null; ip?: string } = {}) {
  const headers = new Headers({ host: 'site.example', 'x-real-ip': init.ip ?? '10.0.0.1' });
  if (init.origin !== null) headers.set('origin', init.origin ?? SITE);
  if (init.cookie) headers.set('cookie', init.cookie);
  return new Request(`${SITE}/api/${path}`, { method: init.method ?? 'GET', body: init.body, headers });
}
const login = (password: string, extra = {}) => session.POST(request('admin/session', { method: 'POST', body: JSON.stringify({ password }), ...extra }));
async function cookie() {
  return (await login(PASSWORD)).headers.get('set-cookie')!.split(';')[0]!;
}

beforeEach(() => {
  vi.stubEnv('ADMIN_PASSWORD', PASSWORD);
  vi.resetAllMocks();
  store.readContent.mockResolvedValue(null);
  store.savePhoto.mockResolvedValue('https://abc.public.blob.vercel-storage.com/photos/x.png');
});
afterEach(() => vi.unstubAllEnvs());

describe('admin sign-in', () => {
  it('sets a cookie scripts cannot read, only for the right password', async () => {
    const ok = await login(PASSWORD);
    expect(ok.status).toBe(200);
    for (const part of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/api/admin']) expect(ok.headers.get('set-cookie')).toContain(part);
    const wrong = await login('nope', { ip: '10.0.0.2' });
    expect(wrong.status).toBe(401);
    expect(wrong.headers.get('set-cookie')).toBeNull();
  });

  it('refuses everything without a password of at least 12 characters', async () => {
    vi.stubEnv('ADMIN_PASSWORD', 'short');
    expect((await login('short')).status).toBe(503);
    vi.stubEnv('ADMIN_PASSWORD', '');
    expect((await login('')).status).toBe(503);
  });

  it('rejects forged, expired and old-password cookies', async () => {
    const good = await cookie();
    expect(isSignedIn(request('x', { cookie: good }))).toBe(true);
    expect(isSignedIn(request('x', { cookie: good }), Date.now() + 9 * 60 * 60 * 1000)).toBe(false);
    expect(isSignedIn(request('x', { cookie: good.replace(/=(\d)/, '=9$1') }))).toBe(false);
    vi.stubEnv('ADMIN_PASSWORD', 'a different password');
    expect(isSignedIn(request('x', { cookie: good }))).toBe(false);
  });

  it('makes a guesser wait after eight wrong tries', async () => {
    vi.useFakeTimers();
    const from = request('x', { ip: '10.0.0.3' });
    for (let i = 0; i < 8; i++) {
      const attempt = signIn(from, `guess ${i}`);
      await vi.runAllTimersAsync();
      expect(await attempt).toEqual({ error: 'wrong' });
    }
    expect(await signIn(from, PASSWORD)).toEqual({ error: 'wait' });
    vi.useRealTimers();
  });
});

describe('admin changes', () => {
  it('needs a session and the site’s own page', async () => {
    const body = JSON.stringify({});
    expect((await content.GET(request('admin/content'))).status).toBe(401);
    expect((await content.PUT(request('admin/content', { method: 'PUT', body }))).status).toBe(401);
    expect((await photo.POST(request('admin/photo', { method: 'POST', body: PNG }))).status).toBe(401);
    const signedIn = await cookie();
    for (const origin of ['https://evil.example', null]) expect((await content.PUT(request('admin/content', { method: 'PUT', body, cookie: signedIn, origin }))).status).toBe(403);
    expect(store.writeContent).not.toHaveBeenCalled();
    expect(store.savePhoto).not.toHaveBeenCalled();
  });

  it('saves cleaned content only', async () => {
    const res = await content.PUT(request('admin/content', { method: 'PUT', cookie: await cookie(), body: JSON.stringify({ storyPhoto: { url: 'https://evil.example/x.png' }, contact: { email: 'a@b.co' }, junk: 1 }) }));
    expect(res.status).toBe(200);
    const written = store.writeContent.mock.calls[0]![0];
    expect(written.contact.email).toBe('a@b.co');
    expect(written.storyPhoto).toBeNull();
    expect(written.junk).toBeUndefined();
  });

  it('refuses broken or oversized input', async () => {
    const signedIn = await cookie();
    const put = (body: string) => content.PUT(request('admin/content', { method: 'PUT', cookie: signedIn, body }));
    expect((await put('{')).status).toBe(400);
    expect((await put('[]')).status).toBe(400);
    expect((await put(`"${'x'.repeat(300 * 1024)}"`)).status).toBe(413);
  });

  it('judges photos by their bytes, not their name', async () => {
    const signedIn = await cookie();
    const post = (body: BodyInit) => photo.POST(request('admin/photo', { method: 'POST', cookie: signedIn, body }));
    expect((await post(PNG)).status).toBe(200);
    expect(store.savePhoto.mock.calls[0]![0]).toMatch(/^[\w-]+\.png$/);
    expect((await post('<svg onload="alert(1)"/>')).status).toBe(415);
    expect((await post(new Uint8Array(4 * 1024 * 1024 + 1))).status).toBe(413);
  });
});

describe('public content', () => {
  it('is null before anything is saved and 503 when storage fails', async () => {
    expect(await (await publicGet()).json()).toEqual({ content: null });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    store.readContent.mockRejectedValue(new Error('down'));
    expect((await publicGet()).status).toBe(503);
  });
});
