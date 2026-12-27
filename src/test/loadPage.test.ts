import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage } from '@/lib/lazyPage';
import { hashToId } from '@/lib/hooks';

describe('loadPage', () => {
  const reload = vi.fn();
  const missing = () => Promise.reject(new TypeError('Failed to fetch dynamically imported module'));
  const settled = (p: Promise<unknown>) => Promise.race([p.then(() => 'loaded', () => 'failed'), new Promise((r) => setTimeout(() => r('pending'), 10))]);

  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('window', { location: { reload } });
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    reload.mockReset();
  });

  it('reloads once when a page file is missing, then gives up instead of looping', async () => {
    expect(await settled(loadPage(missing))).toBe('pending');
    expect(reload).toHaveBeenCalledTimes(1);
    expect(await settled(loadPage(missing))).toBe('failed');
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('can reload again after a page has loaded successfully', async () => {
    void loadPage(missing);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(await loadPage(() => Promise.resolve('page'))).toBe('page');
    void loadPage(missing);
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(2));
  });

  it('does not reload when offline or when storage is blocked', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    expect(await settled(loadPage(missing))).toBe('failed');
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('sessionStorage', undefined);
    expect(await settled(loadPage(missing))).toBe('failed');
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('hashToId', () => {
  it('decodes valid hashes and survives malformed ones', () => {
    expect(hashToId('#updates')).toBe('updates');
    expect(hashToId('#caf%C3%A9')).toBe('café');
    expect(hashToId('#%')).toBe('%');
    expect(hashToId('#%E0%A4%A')).toBe('%E0%A4%A');
  });
});
