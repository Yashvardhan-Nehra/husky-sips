import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { appendFile, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const DEV_FORMS_PATH = '/__dev/forms';
const DEV_ANALYTICS_PATH = '/__dev/analytics';
const DEV_SUBMISSIONS_FILE = '.local/submissions.jsonl';
const MAX_BODY_BYTES = 64 * 1024;

/**
 * Development-only endpoints so forms and analytics have a genuine, inspectable
 * submission path while the real backend is being connected. Submissions are
 * appended to .local/submissions.jsonl (git-ignored). Never served in production.
 */
function devEndpoints(): Plugin {
  return {
    name: 'huskysips-dev-endpoints',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'POST') return next();
        if (req.url !== DEV_FORMS_PATH && req.url !== DEV_ANALYTICS_PATH) return next();
        // Browsers send text/plain cross-site without a preflight; JSON-only keeps other sites out.
        if (!req.headers['content-type']?.startsWith('application/json')) {
          res.statusCode = 415;
          res.end();
          return;
        }
        let raw = '';
        req.on('data', (chunk: Buffer) => {
          raw += chunk.toString('utf8');
          if (raw.length > MAX_BODY_BYTES) req.destroy();
        });
        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          if (req.url === DEV_ANALYTICS_PATH) {
            res.statusCode = 204;
            res.end();
            return;
          }
          try {
            const body = JSON.parse(raw) as Record<string, unknown>;
            const id = randomUUID();
            await mkdir('.local', { recursive: true });
            await appendFile(
              DEV_SUBMISSIONS_FILE,
              JSON.stringify({ ...body, id, receivedAt: new Date().toISOString() }) + '\n',
            );
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, id }));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'invalid_body' }));
          }
        });
      });
    },
  };
}

const API_ROUTES = ['/api/content', '/api/admin/session', '/api/admin/content', '/api/admin/photo'];
const DEV_ADMIN_PASSWORD = 'husky-dev-only'; // for localhost; the live password is set in Vercel

/** Runs the same /api functions Vercel runs, keeping content and photos in .local/admin. */
function devApi(): Plugin {
  return {
    name: 'huskysips-dev-api',
    apply: 'serve',
    configureServer(server) {
      process.env.HUSKY_LOCAL_ADMIN = 'true';
      process.env.ADMIN_PASSWORD ||= loadEnv('development', server.config.root, '').ADMIN_PASSWORD || DEV_ADMIN_PASSWORD;
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
        const photo = /^\/api\/local-photo\/([\w-]+\.(jpg|png|webp))$/.exec(url.pathname);
        try {
          if (photo) {
            res.setHeader('Content-Type', photo[2] === 'jpg' ? 'image/jpeg' : `image/${photo[2]}`);
            res.end(await readFile(path.join(server.config.root, '.local/admin', photo[1]!)));
            return;
          }
          if (!API_ROUTES.includes(url.pathname)) return next();
          const handlers = (await server.ssrLoadModule(`${url.pathname}.ts`)) as Record<string, ((r: Request) => Response | Promise<Response>) | undefined>;
          const method = req.method ?? 'GET';
          const handler = handlers[method];
          if (!handler) {
            res.statusCode = 405;
            res.end();
            return;
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const headers = Object.entries(req.headers).filter((h): h is [string, string] => typeof h[1] === 'string');
          const reply = await handler(new Request(url, { method, headers, body: method === 'GET' || method === 'DELETE' ? undefined : Buffer.concat(chunks) }));
          res.statusCode = reply.status;
          reply.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await reply.arrayBuffer()));
        } catch (e) {
          server.config.logger.error(String(e));
          res.statusCode = photo ? 404 : 500;
          res.end();
        }
      });
    },
  };
}

/** README files beside the assets in public/ are notes for maintainers; keep them off the live site. */
function omitInternalNotes(): Plugin {
  let outDir = '';
  return {
    name: 'huskysips-omit-internal-notes',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      const files = await readdir(outDir, { recursive: true });
      await Promise.all(files.filter((f) => f.endsWith('.md')).map((f) => rm(path.join(outDir, f))));
    },
  };
}

export default defineConfig({
  plugins: [react(), devEndpoints(), devApi(), omitInternalNotes()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
  server: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
    },
  },
});
