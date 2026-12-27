import { contentFromConfig, normalizeContent } from '../../src/config/content.js';
import { siteConfig } from '../../src/config/site.config.js';
import { refuse } from '../../server/auth.js';
import { json, readLimited } from '../../server/http.js';
import { getStore } from '../../server/store.js';

const MAX_BYTES = 256 * 1024;

export async function GET(request: Request): Promise<Response> {
  const refused = refuse(request);
  if (refused) return refused;
  const store = getStore();
  if (!store) return json({ error: 'no_storage' }, 503);
  try {
    return json({ content: normalizeContent(await store.readContent(), contentFromConfig(siteConfig)) });
  } catch (e) {
    console.error('admin: read failed', e);
    return json({ error: 'storage_failed' }, 502);
  }
}

export async function PUT(request: Request): Promise<Response> {
  const refused = refuse(request);
  if (refused) return refused;
  const store = getStore();
  if (!store) return json({ error: 'no_storage' }, 503);
  const body = await readLimited(request, MAX_BYTES);
  if (!body) return json({ error: 'too_large' }, 413);
  let raw: unknown;
  try {
    raw = JSON.parse(new TextDecoder().decode(body));
  } catch {
    return json({ error: 'invalid' }, 400);
  }
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return json({ error: 'invalid' }, 400);
  const content = normalizeContent(raw, contentFromConfig(siteConfig));
  try {
    await store.writeContent(content);
  } catch (e) {
    console.error('admin: save failed', e);
    return json({ error: 'storage_failed' }, 502);
  }
  return json({ content });
}
