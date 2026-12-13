/**
 * Menjalankan website + panel admin secara LOKAL (tanpa Cloudflare), untuk uji coba.
 *   npm run build && npm run admin:dev   → http://localhost:8788/admin/
 * - Halaman website disajikan dari folder dist/ (atau diteruskan ke `astro dev` dengan --proxy http://localhost:4321)
 * - /api/* dijalankan oleh fungsi yang sama dengan di Cloudflare (functions/api/[[path]].js)
 * - Penyimpanan: langsung ke file di folder proyek ini (bukan GitHub). Commit git dilakukan sendiri.
 * Akun & secret dibaca dari file .dev.vars (lihat .dev.vars.example).
 */
import http from 'node:http';
import { readFile, writeFile, readdir, unlink, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT || 8788);
const proxyArg = process.argv.indexOf('--proxy');
const proxy = proxyArg > -1 ? process.argv[proxyArg + 1] : null;

const env = {};
if (existsSync(join(root, '.dev.vars'))) {
  for (const line of (await readFile(join(root, '.dev.vars'), 'utf8')).split('\n')) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^"(.*)"$/, '$1').replace(/\\n/g, '\n');
  }
}

const safe = (p) => {
  const full = normalize(join(root, p));
  if (!full.startsWith(root)) throw new Error('path di luar proyek');
  return full;
};
env.__backend = {
  ready: () => true,
  readText: async (p) => (existsSync(safe(p)) ? readFile(safe(p), 'utf8') : null),
  readBinary: async (p) => (existsSync(safe(p)) ? (await readFile(safe(p))).buffer : null),
  listDir: async (dir) => {
    const names = (await readdir(safe(dir))).filter((n) => !n.startsWith('.'));
    return Promise.all(names.map(async (name) => ({ name, path: `${dir}/${name}`, content: await readFile(safe(`${dir}/${name}`), 'utf8') })));
  },
  listMedia: async (dir) => {
    const names = (await readdir(safe(dir))).filter((n) => !n.startsWith('.'));
    return Promise.all(names.map(async (name) => ({ name, path: `${dir}/${name}`, size: (await stat(safe(`${dir}/${name}`))).size })));
  },
  commit: async ({ message, files, deletes }) => {
    for (const f of files) {
      await mkdir(dirname(safe(f.path)), { recursive: true });
      await writeFile(safe(f.path), f.encoding === 'base64' ? Buffer.from(f.content, 'base64') : f.content);
    }
    for (const p of deletes) if (existsSync(safe(p))) await unlink(safe(p));
    console.log(`[admin] disimpan: ${message} — ${files.length} file, ${deletes.length} dihapus`);
    return { oid: 'local', url: '' };
  },
  status: async () => ({ state: 'success', sha: 'local', message: 'Mode lokal (tanpa deploy)', date: new Date().toISOString() }),
};

const { onRequest } = await import(join(root, 'functions/api/[[path]].js'));
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json' };

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (proxy) {
    const r = await fetch(proxy + url.pathname + url.search, { headers: { accept: req.headers.accept || '*/*' } });
    res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'text/plain' });
    return res.end(Buffer.from(await r.arrayBuffer()));
  }
  let p = decodeURIComponent(url.pathname);
  let file = join(root, 'dist', p);
  if (p.endsWith('/')) file = join(file, 'index.html');
  else if (!extname(p) && existsSync(file + '/index.html')) {
    res.writeHead(308, { location: p + '/' });
    return res.end();
  }
  if (!normalize(file).startsWith(join(root, 'dist')) || !existsSync(file)) {
    res.writeHead(404, { 'content-type': MIME['.html'] });
    return res.end(existsSync(join(root, 'dist/404.html')) ? await readFile(join(root, 'dist/404.html')) : 'Not found');
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(await readFile(file));
}

http
  .createServer(async (req, res) => {
    try {
      if (req.url.startsWith('/api/')) {
        const chunks = [];
        for await (const c of req) chunks.push(c);
        const body = chunks.length ? Buffer.concat(chunks) : undefined;
        const request = new Request(`http://localhost:${port}${req.url}`, {
          method: req.method,
          headers: req.headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
        });
        const response = await onRequest({ request, env, params: {}, waitUntil() {}, next: () => new Response('', { status: 404 }), data: {} });
        const headers = Object.fromEntries(response.headers);
        res.writeHead(response.status, headers);
        return res.end(Buffer.from(await response.arrayBuffer()));
      }
      await serveStatic(req, res);
    } catch (e) {
      console.error(e);
      res.writeHead(500);
      res.end(String(e));
    }
  })
  .listen(port, () => console.log(`Admin lokal: http://localhost:${port}/admin/  (data disimpan ke folder proyek)`));
