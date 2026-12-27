import { randomUUID } from 'node:crypto';
import { refuse } from '../../server/auth.js';
import { json, readLimited } from '../../server/http.js';
import { getStore } from '../../server/store.js';

/** Vercel accepts request bodies up to 4.5 MB; the admin page shrinks photos well below this. */
const MAX_BYTES = 4 * 1024 * 1024;

/** Goes by the file's own first bytes, not by the name or type the browser claims. */
function sniff(b: Uint8Array): { ext: string; type: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return { ext: 'png', type: 'image/png' };
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  return null;
}

export async function POST(request: Request): Promise<Response> {
  const refused = refuse(request);
  if (refused) return refused;
  const store = getStore();
  if (!store) return json({ error: 'no_storage' }, 503);
  const bytes = await readLimited(request, MAX_BYTES);
  if (!bytes) return json({ error: 'too_large' }, 413);
  const kind = sniff(bytes);
  if (!kind) return json({ error: 'not_a_photo' }, 415);
  try {
    return json({ url: await store.savePhoto(`${randomUUID()}.${kind.ext}`, bytes, kind.type) });
  } catch (e) {
    console.error('admin: photo failed', e);
    return json({ error: 'storage_failed' }, 502);
  }
}
