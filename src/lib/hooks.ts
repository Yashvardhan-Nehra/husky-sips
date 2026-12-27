import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

export function useMediaQuery(query: string): boolean {
  const get = () => (typeof window !== 'undefined' && 'matchMedia' in window ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    if (typeof window === 'undefined' || !('matchMedia' in window)) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

const BASE_TITLE = 'HuskySips';

export function usePageMeta(title: string, description?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : `${BASE_TITLE} — Sip the drink. Eat the fruit.`;
    if (description) {
      let tag = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.name = 'description';
        document.head.appendChild(tag);
      }
      tag.content = description;
    }
  }, [title, description]);
}

/** Element id from a URL hash. A malformed escape such as "#%" is used as typed instead of throwing. */
export function hashToId(hash: string): string {
  const raw = hash.slice(1);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** Scroll to top on route change, or to the hash target when present. */
export function useScrollManager(): void {
  const { pathname, hash } = useLocation();
  const last = useRef<string>('');
  useEffect(() => {
    const key = pathname + hash;
    if (hash) {
      const el = document.getElementById(hashToId(hash));
      if (el) {
        el.scrollIntoView({ block: 'start' });
        if (el instanceof HTMLElement) el.focus({ preventScroll: true });
        last.current = key;
        return;
      }
    }
    if (last.current.split('#')[0] !== pathname) window.scrollTo({ top: 0 });
    last.current = key;
  }, [pathname, hash]);
}

/** True once the element has scrolled into view. Starts true when motion is reduced, so nothing waits on an animation. */
export function useSeen<T extends Element>(threshold: number) {
  const reduced = useReducedMotion();
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen || reduced) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setSeen(true);
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, reduced, threshold]);
  return { ref, seen: seen || reduced };
}

/** Tracks whether a form has been on screen long enough to be filled by a human. */
export function useFormTiming() {
  const startedAt = useRef<number>(0);
  useEffect(() => {
    startedAt.current = performance.now();
  }, []);
  return startedAt;
}
