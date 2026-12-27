import { describe, expect, it } from 'vitest';
import { applyContent, cleanInstagramName, cleanInstagramUrl, cleanPhone, contentFromConfig, isPhotoUrl, normalizeContent, publicContent } from '@/config/content';
import { siteConfig } from '@/config/site.config';

const base = contentFromConfig(siteConfig);
const PHOTO = 'https://abc123.public.blob.vercel-storage.com/photos/one.jpg';

describe('content rules', () => {
  it('only accepts photos from the site’s own storage', () => {
    expect(isPhotoUrl(PHOTO)).toBe(true);
    for (const bad of ['https://evil.example/photos/one.jpg', 'https://abc.public.blob.vercel-storage.com.evil.example/photos/a.jpg', 'javascript:alert(1)', '/api/local-photo/../site.json', `${PHOTO}" onerror="x`, null]) expect(isPhotoUrl(bad)).toBe(false);
  });

  it('keeps only real Instagram post links and drops tracking', () => {
    expect(cleanInstagramUrl('https://www.instagram.com/reel/ABC_1-x/?igsh=zz')).toBe('https://www.instagram.com/reel/ABC_1-x/');
    expect(cleanInstagramUrl('instagram.com/someone/p/XYZ')).toBe('https://www.instagram.com/p/XYZ/');
    for (const bad of ['https://instagram.com.evil.example/reel/A', 'https://www.instagram.com/someone/', 'javascript:alert(1)', '']) expect(cleanInstagramUrl(bad)).toBeNull();
  });

  it('cleans contact details', () => {
    expect(cleanInstagramName('https://www.instagram.com/husky.sips/?hl=en')).toBe('@husky.sips');
    expect(cleanInstagramName('husky sips')).toBeNull();
    expect(cleanPhone('+91 98765-43210')).toBe('+91 98765-43210');
    expect(cleanPhone('call me')).toBeNull();
  });

  it('turns anything into valid content', () => {
    for (const junk of [null, 'x', 7, [], { fruits: 'x', drink: null, gallery: {}, episodes: 'x', contact: 1 }]) expect(() => normalizeContent(junk, base)).not.toThrow();
    const c = normalizeContent({ fruits: { kiwi: { available: false }, durian: { available: true } }, drink: { show: true, priceInr: -5 }, gallery: [{ url: PHOTO }, { url: 'x' }], extra: 1 }, base);
    expect(c.fruits.kiwi!.available).toBe(false);
    expect(c.fruits.durian).toBeUndefined();
    expect(c.drink.priceInr).toBeNull();
    expect(c.gallery).toEqual([{ url: PHOTO, alt: '' }]);
    expect('extra' in c).toBe(false);
  });

  it('never shows an episode without a link, and keeps hidden ones out of the public answer', () => {
    const c = normalizeContent({ episodes: [{ id: 'a', title: 'A', show: true }, { id: 'b', title: 'B', show: true, instagramUrl: 'https://www.instagram.com/reel/B1/' }] }, base);
    expect(c.episodes.map((e) => e.show)).toEqual([false, true]);
    expect(publicContent(c).episodes.map((e) => e.id)).toEqual(['b']);
  });

  it('applies to the site settings and keeps built-in transcripts and posters', () => {
    const config = structuredClone(siteConfig);
    const c = normalizeContent({ fruits: { orange: { available: false } }, drink: { show: false, priceInr: 150 }, episodes: [{ id: 'ep2', title: 'New title', show: true, instagramUrl: 'https://www.instagram.com/reel/B1/' }], contact: { email: 'a@b.co' } }, base);
    applyContent(config, c);
    expect(config.catalog.fruits.find((f) => f.id === 'orange')!.available).toBe(false);
    expect(config.recipes[0]!.status).toBe('draft');
    expect(config.pack.priceInr).toBe(150);
    expect(config.contact.email).toBe('a@b.co');
    expect(config.episodes).toHaveLength(1);
    expect(config.episodes[0]).toMatchObject({ number: 1, title: 'New title', status: 'approved', poster: { name: 'episode-02-poster' } });
  });

  it('survives a round trip unchanged', () => {
    expect(normalizeContent(JSON.parse(JSON.stringify(base)), base)).toEqual(base);
  });
});
