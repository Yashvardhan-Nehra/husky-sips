import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BlobNotFoundError, get, put } from '@vercel/blob';

/**
 * Where /admin keeps its content and photos: Vercel Blob when hosted, the git-ignored
 * .local/admin folder while developing. null when hosted without storage connected.
 */
export interface Store {
  readContent(): Promise<unknown>;
  writeContent(content: unknown): Promise<void>;
  savePhoto(name: string, bytes: Uint8Array, contentType: string): Promise<string>;
}

const CONTENT_FILE = 'content/site.json';
const CONTENT_CACHE_SECONDS = 60;

const blobStore: Store = {
  async readContent() {
    try {
      const found = await get(CONTENT_FILE, { access: 'public', useCache: false });
      return found?.stream ? await new Response(found.stream).json() : null;
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null;
      throw e;
    }
  },
  async writeContent(content) {
    await put(CONTENT_FILE, JSON.stringify(content), { access: 'public', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: CONTENT_CACHE_SECONDS });
  },
  async savePhoto(name, bytes, contentType) {
    return (await put(`photos/${name}`, Buffer.from(bytes), { access: 'public', contentType })).url;
  },
};

export const LOCAL_DIR = path.resolve('.local/admin');
const localStore: Store = {
  async readContent() {
    try {
      return JSON.parse(await readFile(path.join(LOCAL_DIR, 'site.json'), 'utf8')) as unknown;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
  },
  async writeContent(content) {
    await mkdir(LOCAL_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_DIR, 'site.json'), JSON.stringify(content, null, 2));
  },
  async savePhoto(name, bytes) {
    await mkdir(LOCAL_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_DIR, name), bytes);
    return `/api/local-photo/${name}`;
  },
};

export function getStore(): Store | null {
  if (process.env.HUSKY_LOCAL_ADMIN === 'true' && !process.env.VERCEL) return localStore;
  return process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? blobStore : null;
}
