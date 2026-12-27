import { useSyncExternalStore } from 'react';
import { applyContent, contentFromConfig, normalizeContent } from '@/config/content';
import { siteConfig } from '@/config/site.config';

/**
 * Puts what the owner saved in /admin on top of the built-in settings. The last copy is kept in
 * the browser so returning visitors see it straight away. If nothing can be loaded, the built-in
 * settings simply stay.
 */
const CACHE_KEY = 'huskysips:content';
const TIMEOUT_MS = 8000;

const builtIn = contentFromConfig(siteConfig);
const builtInEpisodes = siteConfig.episodes;
let shown = JSON.stringify(normalizeContent(builtIn, builtIn));
let version = 0;
const listeners = new Set<() => void>();

export function showContent(raw: unknown): void {
  const content = normalizeContent(raw, builtIn);
  const next = JSON.stringify(content);
  if (next === shown) return;
  shown = next;
  applyContent(siteConfig, content, builtInEpisodes);
  version += 1;
  listeners.forEach((l) => l());
}

function remember(raw: unknown): void {
  try {
    if (raw === null) localStorage.removeItem(CACHE_KEY);
    else localStorage.setItem(CACHE_KEY, JSON.stringify(raw));
  } catch {
    /* storage blocked: the next visit loads it again */
  }
}

export async function loadContent(): Promise<void> {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) showContent(JSON.parse(cached));
  } catch {
    /* storage blocked or damaged: carry on without it */
  }
  try {
    const res = await fetch('/api/content', { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) return;
    const { content } = (await res.json()) as { content?: unknown };
    if (content === undefined) return;
    remember(content);
    showContent(content ?? builtIn);
  } catch {
    /* offline, or hosted without /api: the built-in settings stay */
  }
}

/** Re-renders the calling component whenever the content changes. */
export function useLiveContent(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version,
  );
}
