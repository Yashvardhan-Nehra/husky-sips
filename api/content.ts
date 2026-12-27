import { contentFromConfig, normalizeContent, publicContent } from '../src/config/content.js';
import { siteConfig } from '../src/config/site.config.js';
import { json } from '../server/http.js';
import { getStore } from '../server/store.js';

/** Public: what the owner has set in /admin. `content` is null until something is saved. */
export async function GET(): Promise<Response> {
  const store = getStore();
  try {
    const raw = store ? await store.readContent() : null;
    // The CDN answers most visits; a saved change shows up within about a minute.
    return json({ content: raw === null ? null : publicContent(normalizeContent(raw, contentFromConfig(siteConfig))) }, 200, { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' });
  } catch (e) {
    console.error('content: read failed', e);
    return json({ error: 'unavailable' }, 503);
  }
}
