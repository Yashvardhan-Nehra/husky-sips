import type { Episode, SiteConfig } from './types';

/**
 * What the owner can change from /admin. The same checks run in the browser and on the server,
 * so nothing unexpected can be saved or shown.
 *
 * This file is also loaded by the server functions in /api: keep it free of "@/" imports.
 */
export interface Photo {
  url: string;
  alt: string;
}
export interface FruitContent {
  available: boolean;
  photo: Photo | null;
}
export interface EpisodeContent {
  id: string;
  title: string;
  summary: string;
  instagramUrl: string | null;
  photo: Photo | null;
  show: boolean;
}
export interface ContactContent {
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram: string | null;
}
export interface SiteContent {
  fruits: Record<string, FruitContent>;
  drink: { show: boolean; priceInr: number | null; sizeLabel: string | null; photo: Photo | null };
  storyPhoto: Photo | null;
  gallery: Photo[];
  episodes: EpisodeContent[];
  contact: ContactContent;
}

export const MAX_GALLERY = 24;
export const MAX_EPISODES = 60;
const MAX_LINE = 120;
const MAX_TEXT = 400;
const MAX_PRICE = 100_000;

/* ---------- Checks ---------- */

/** Photos come only from the site's own storage (or the local folder while developing). */
const PHOTO_URL = /^(https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/photos\/[\w.-]+|\/api\/local-photo\/[\w.-]+)$/i;

export function isPhotoUrl(v: unknown): v is string {
  return typeof v === 'string' && PHOTO_URL.test(v);
}

/** Accepts a post or reel link and drops the tracking part. null when it is not one. */
export function cleanInstagramUrl(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const m = /^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/i.exec(v.trim());
  return m ? `https://www.instagram.com/${m[1]!.toLowerCase() === 'reels' ? 'reel' : m[1]!.toLowerCase()}/${m[2]}/` : null;
}

export function cleanEmail(v: unknown): string | null {
  const s = text(v, MAX_LINE);
  return s && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(s) ? s : null;
}

export function cleanPhone(v: unknown): string | null {
  const s = text(v, 24);
  return s && /^\+?[\d\s()-]+$/.test(s) && s.replace(/\D/g, '').length >= 8 ? s : null;
}

/** A username, "@username" or profile link → "@username". */
export function cleanInstagramName(v: unknown): string | null {
  const s = text(v, MAX_LINE);
  const m = s && /^(?:(?:https?:\/\/)?(?:www\.)?instagram\.com\/)?@?([\w.]{1,30})\/?(?:\?.*)?$/i.exec(s);
  return m ? `@${m[1]}` : null;
}

function text(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  return v.trim().slice(0, max) || null;
}
function record(v: unknown): Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}
function photo(v: unknown): Photo | null {
  const { url, alt } = record(v);
  return isPhotoUrl(url) ? { url, alt: text(alt, MAX_LINE) ?? '' } : null;
}

/** Turns anything into valid content. Missing parts fall back to `base`; unknown parts are dropped. */
export function normalizeContent(raw: unknown, base: SiteContent): SiteContent {
  const r = record(raw);
  const fruits = record(r.fruits);
  const drink = 'drink' in r ? record(r.drink) : base.drink;
  const contact = 'contact' in r ? record(r.contact) : base.contact;
  const price = drink.priceInr;
  const seen = new Set<string>();

  return {
    fruits: Object.fromEntries(
      Object.entries(base.fruits).map(([id, fallback]) => {
        const f = record(fruits[id]);
        return [id, { available: typeof f.available === 'boolean' ? f.available : fallback.available, photo: photo(f.photo) }];
      }),
    ),
    drink: {
      show: drink.show === true,
      priceInr: typeof price === 'number' && Number.isInteger(price) && price > 0 && price <= MAX_PRICE ? price : null,
      sizeLabel: text(drink.sizeLabel, 40),
      photo: photo(drink.photo),
    },
    storyPhoto: photo(r.storyPhoto),
    gallery: (Array.isArray(r.gallery) ? r.gallery : []).map(photo).filter((p): p is Photo => p !== null).slice(0, MAX_GALLERY),
    episodes: (Array.isArray(r.episodes) ? r.episodes : base.episodes)
      .slice(0, MAX_EPISODES)
      .map(record)
      .flatMap((e): EpisodeContent[] => {
        const id = text(e.id, 40);
        if (!id || !/^[a-z0-9-]+$/.test(id) || seen.has(id)) return [];
        seen.add(id);
        const instagramUrl = cleanInstagramUrl(e.instagramUrl);
        const title = text(e.title, MAX_LINE) ?? '';
        // Nothing to watch, nothing to show.
        return [{ id, title, summary: text(e.summary, MAX_TEXT) ?? '', instagramUrl, photo: photo(e.photo), show: e.show === true && instagramUrl !== null && title !== '' }];
      }),
    contact: {
      email: cleanEmail(contact.email),
      phone: cleanPhone(contact.phone),
      whatsapp: cleanPhone(contact.whatsapp),
      instagram: cleanInstagramName(contact.instagram),
    },
  };
}

/** What visitors may see: episodes that are still hidden stay out of the public answer. */
export function publicContent(content: SiteContent): SiteContent {
  return { ...content, episodes: content.episodes.filter((e) => e.show) };
}

/* ---------- To and from the site settings ---------- */

/** The content the site ships with, before anything is changed in /admin. */
export function contentFromConfig(config: SiteConfig): SiteContent {
  const recipe = config.recipes[0];
  const { email, phone, whatsapp, instagram } = config.contact;
  return {
    fruits: Object.fromEntries(config.catalog.fruits.map((f) => [f.id, { available: f.available, photo: f.photo ?? null }])),
    drink: { show: recipe?.status === 'approved', priceInr: config.pack.priceInr, sizeLabel: config.pack.sizeLabel, photo: recipe?.photo ?? null },
    storyPhoto: config.storyPhoto,
    gallery: config.gallery,
    episodes: config.episodes.map((e) => ({ id: e.id, title: e.title, summary: e.summary, instagramUrl: e.instagramUrl, photo: e.photo ?? null, show: e.status === 'approved' })),
    contact: { email, phone, whatsapp, instagram },
  };
}

/** Writes content into the live settings object the pages read from. `builtIn` supplies posters and transcripts. */
export function applyContent(config: SiteConfig, content: SiteContent, builtIn: Episode[] = config.episodes): void {
  for (const f of config.catalog.fruits) {
    const c = content.fruits[f.id];
    if (!c) continue;
    f.available = c.available;
    f.photo = c.photo;
    if (c.available) f.status = 'approved';
  }
  const recipe = config.recipes[0];
  if (recipe) {
    recipe.status = content.drink.show ? 'approved' : 'draft';
    recipe.photo = content.drink.photo;
  }
  config.pack = { ...config.pack, priceInr: content.drink.priceInr, sizeLabel: content.drink.sizeLabel };
  config.storyPhoto = content.storyPhoto;
  config.gallery = content.gallery;
  config.contact = { ...config.contact, ...content.contact };
  config.episodes = content.episodes.map((e, i) => {
    const known = builtIn.find((k) => k.id === e.id);
    return {
      video: null,
      poster: null,
      captionsBurnedIn: false,
      transcript: null,
      durationSec: null,
      ...known,
      id: e.id,
      number: i + 1,
      title: e.title,
      summary: e.summary,
      instagramUrl: e.instagramUrl,
      photo: e.photo,
      status: e.show ? 'approved' : 'draft',
    };
  });
}
