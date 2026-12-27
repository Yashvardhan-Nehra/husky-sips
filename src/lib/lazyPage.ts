import { lazy, type ComponentType } from 'react';

const RELOADED_KEY = 'huskysips:reloaded-for-update';

/** True once per failure. False when already used, offline or storage is blocked, so it cannot loop. */
function claimReload(): boolean {
  if (!navigator.onLine) return false;
  try {
    if (sessionStorage.getItem(RELOADED_KEY)) return false;
    sessionStorage.setItem(RELOADED_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

function clearReload(): void {
  try {
    sessionStorage.removeItem(RELOADED_KEY);
  } catch {
    /* storage blocked: nothing was stored */
  }
}

/**
 * Page files are renamed on every deploy, so a tab opened before a deploy asks for files that no
 * longer exist. Reload once to pick up the new version; if that fails too, the error page shows.
 */
export async function loadPage<T>(load: () => Promise<T>): Promise<T> {
  try {
    const page = await load();
    clearReload();
    return page;
  } catch (error) {
    if (!claimReload()) throw error;
    window.location.reload();
    return new Promise<never>(() => {}); // keep the loading state up until the reload happens
  }
}

export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() => loadPage(load));
}
