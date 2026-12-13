/**
 * API panel admin RFF (Cloudflare Pages Functions) — semua di bawah /api/*.
 *
 *  POST /api/login        {username, password}  → set cookie sesi
 *  POST /api/logout
 *  GET  /api/me
 *  GET  /api/file?path=…  isi file teks (JSON/Markdown)
 *  GET  /api/collection?dir=…   semua entri satu koleksi
 *  GET  /api/media?path=…       gambar (untuk pratinjau di admin)
 *  GET  /api/media-list         daftar foto yang sudah diunggah
 *  POST /api/commit       {message, files:[{path,content,encoding}], deletes:[path]}
 *  GET  /api/status       status build website terakhir
 */
import {
  verifyLogin,
  createSession,
  readSession,
  sessionCookie,
  clearCookie,
  sessionReady,
  loginBlocked,
  loginFailed,
  loginSucceeded,
} from '../_lib/auth.js';
import { githubBackend } from '../_lib/github.js';

const TEXT_PATH = /^src\/(content\/(produk|testimoni|faq|galeri|keunggulan)\/[a-z0-9][a-z0-9_-]*\.(md|json)|data\/[a-z]+\.json)$/;
const MEDIA_PATH = /^src\/assets\/uploads\/[a-z0-9][a-z0-9_.-]*\.(webp|jpe?g|png|avif|gif)$/;
const COLLECTION_DIR = /^src\/content\/(produk|testimoni|faq|galeri|keunggulan)$/;
const MEDIA_DIR = 'src/assets/uploads';
const MAX_BODY = 20 * 1024 * 1024;

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extra },
  });
const fail = (message, status = 400) => json({ error: message }, status);

const validPath = (p, re) => typeof p === 'string' && !p.includes('..') && !p.includes('//') && re.test(p);
const MIME = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', avif: 'image/avif', gif: 'image/gif' };

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, '').replace(/\/$/, '');
  const method = request.method;
  const secure = url.protocol === 'https:';

  try {
    // Perlindungan CSRF: permintaan yang mengubah data harus dari situs ini sendiri & berupa JSON.
    if (method !== 'GET' && method !== 'HEAD') {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return fail('Asal permintaan tidak diizinkan', 403);
      if (!(request.headers.get('Content-Type') || '').includes('application/json')) return fail('Format tidak didukung', 415);
      const len = Number(request.headers.get('Content-Length') || 0);
      if (len > MAX_BODY) return fail('Ukuran data terlalu besar (maks. 20 MB)', 413);
    }

    if (!sessionReady(env) || !env.ADMIN_USERS) {
      return fail('Admin belum dikonfigurasi: isi secret SESSION_SECRET dan ADMIN_USERS di Cloudflare Pages.', 503);
    }

    /* ---------- tanpa login ---------- */
    if (route === 'login' && method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'local';
      if (loginBlocked(ip)) return fail('Terlalu banyak percobaan. Coba lagi dalam 15 menit.', 429);
      const body = await request.json().catch(() => ({}));
      const user = await verifyLogin(env, body.username, body.password);
      if (!user) {
        loginFailed(ip);
        await new Promise((r) => setTimeout(r, 700));
        return fail('Username atau password salah', 401);
      }
      loginSucceeded(ip);
      const token = await createSession(env, user);
      return json({ user }, 200, { 'Set-Cookie': sessionCookie(token, secure) });
    }
    if (route === 'logout' && method === 'POST') {
      return json({ ok: true }, 200, { 'Set-Cookie': clearCookie(secure) });
    }

    /* ---------- wajib login ---------- */
    const session = await readSession(env, request);
    if (!session) return fail('Sesi berakhir, silakan masuk lagi', 401);

    const store = env.__backend ?? githubBackend(env);
    if (!store.ready()) return fail('Token GitHub (GITHUB_TOKEN) belum diisi di Cloudflare Pages.', 503);

    if (route === 'me' && method === 'GET') return json({ user: session.username });

    if (route === 'file' && method === 'GET') {
      const path = url.searchParams.get('path');
      if (!validPath(path, TEXT_PATH)) return fail('Path tidak valid');
      const content = await store.readText(path);
      if (content === null) return fail('File tidak ditemukan', 404);
      return json({ path, content });
    }

    if (route === 'collection' && method === 'GET') {
      const dir = url.searchParams.get('dir');
      if (!validPath(dir, COLLECTION_DIR)) return fail('Folder tidak valid');
      return json({ items: await store.listDir(dir) });
    }

    if (route === 'media' && method === 'GET') {
      const path = url.searchParams.get('path')?.replace(/^\//, '');
      if (!validPath(path, MEDIA_PATH)) return fail('Path gambar tidak valid');
      const buf = await store.readBinary(path);
      if (!buf) return fail('Gambar tidak ditemukan', 404);
      const ext = path.split('.').pop().toLowerCase();
      return new Response(buf, { headers: { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
    }

    if (route === 'media-list' && method === 'GET') {
      return json({ items: await store.listMedia(MEDIA_DIR) });
    }

    if (route === 'commit' && method === 'POST') {
      const body = await request.json().catch(() => null);
      if (!body) return fail('Data tidak valid');
      const files = Array.isArray(body.files) ? body.files : [];
      const deletes = Array.isArray(body.deletes) ? body.deletes : [];
      if (!files.length && !deletes.length) return fail('Tidak ada perubahan');
      for (const f of files) {
        const isMedia = validPath(f.path, MEDIA_PATH);
        if (!isMedia && !validPath(f.path, TEXT_PATH)) return fail(`Path tidak diizinkan: ${f.path}`);
        if (typeof f.content !== 'string') return fail('Isi file tidak valid');
        if (isMedia !== (f.encoding === 'base64')) return fail('Encoding file tidak sesuai');
        if (!isMedia && f.path.endsWith('.json')) {
          try { JSON.parse(f.content); } catch { return fail(`JSON rusak: ${f.path}`); }
        }
      }
      for (const p of deletes) {
        if (!validPath(p, TEXT_PATH) && !validPath(p, MEDIA_PATH)) return fail(`Path tidak diizinkan: ${p}`);
        if (/^src\/data\//.test(p)) return fail('File pengaturan tidak boleh dihapus');
      }
      const message = `${String(body.message || 'Perbarui konten').slice(0, 120)} (admin: ${session.username})`;
      const commit = await store.commit({ message, files, deletes });
      return json({ ok: true, commit });
    }

    if (route === 'status' && method === 'GET') {
      return json(await store.status());
    }

    return fail('Tidak ditemukan', 404);
  } catch (err) {
    const msg = String(err?.message || err);
    const conflict = /expectedHeadOid|head.*changed|not.*up to date/i.test(msg);
    return fail(conflict ? 'Ada perubahan lain yang baru saja disimpan. Muat ulang halaman lalu coba lagi.' : `Terjadi kesalahan: ${msg}`, conflict ? 409 : 500);
  }
}
