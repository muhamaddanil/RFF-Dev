/**
 * Autentikasi admin: username + password (hash PBKDF2-SHA256) dan sesi cookie bertanda tangan HMAC.
 *
 * Akun disimpan di secret ADMIN_USERS (Cloudflare Pages → Settings → Variables and Secrets),
 * satu akun per baris, dibuat dengan: `npm run admin:user`
 *   format: username:pbkdf2:ITERASI:SALT_BASE64:HASH_BASE64
 * Sesi ditandatangani dengan secret SESSION_SECRET (acak, minimal 32 karakter).
 */

const enc = new TextEncoder();
export const COOKIE = 'rff_admin';
const SESSION_DAYS = 7;
const MAX_ITER = 100000; // batas PBKDF2 di runtime Cloudflare Workers

export const b64 = {
  encode(bytes) {
    let s = '';
    const arr = new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i += 0x8000) s += String.fromCharCode(...arr.subarray(i, i + 0x8000));
    return btoa(s);
  },
  decode(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  },
  url: (bytes) => b64.encode(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  fromUrl: (s) => b64.decode(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)),
};

export function parseUsers(raw = '') {
  const users = new Map();
  for (const line of String(raw).split(/[\n;]+/)) {
    const parts = line.trim().split(':');
    if (parts.length !== 5 || parts[1] !== 'pbkdf2') continue;
    const [username, , iter, salt, hash] = parts;
    users.set(username.toLowerCase(), { username, iter: Math.min(Number(iter) || MAX_ITER, MAX_ITER), salt, hash });
  }
  return users;
}

export async function pbkdf2(password, saltBytes, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations }, key, 256);
  return new Uint8Array(bits);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

const DUMMY = { iter: MAX_ITER, salt: 'AAAAAAAAAAAAAAAAAAAAAA==', hash: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' };

/** Mengembalikan nama user jika cocok, atau null. Waktu proses dibuat sama untuk user yang tidak ada. */
export async function verifyLogin(env, username, password) {
  const users = parseUsers(env.ADMIN_USERS);
  const u = users.get(String(username || '').trim().toLowerCase());
  const rec = u ?? DUMMY;
  const got = await pbkdf2(String(password || ''), b64.decode(rec.salt), rec.iter);
  const ok = timingSafeEqual(got, b64.decode(rec.hash));
  return u && ok ? u.username : null;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export function sessionReady(env) {
  return typeof env.SESSION_SECRET === 'string' && env.SESSION_SECRET.length >= 32;
}

export async function createSession(env, username) {
  const payload = b64.url(enc.encode(JSON.stringify({ u: username, exp: Date.now() + SESSION_DAYS * 864e5 })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(env.SESSION_SECRET), enc.encode(payload));
  return `${payload}.${b64.url(sig)}`;
}

export async function readSession(env, request) {
  if (!sessionReady(env)) return null;
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig) return null;
  try {
    const valid = await crypto.subtle.verify('HMAC', await hmacKey(env.SESSION_SECRET), b64.fromUrl(sig), enc.encode(payload));
    if (!valid) return null;
    const data = JSON.parse(new TextDecoder().decode(b64.fromUrl(payload)));
    if (!data.exp || data.exp < Date.now()) return null;
    // Akun yang sudah dihapus dari ADMIN_USERS otomatis tidak bisa masuk lagi.
    if (!parseUsers(env.ADMIN_USERS).has(String(data.u).toLowerCase())) return null;
    return { username: data.u };
  } catch {
    return null;
  }
}

export function sessionCookie(token, secure = true) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure ? '; Secure' : ''}`;
}
export function clearCookie(secure = true) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`;
}

/* Pembatas percobaan login (per instance server; lapisan tambahan selain hash yang lambat). */
const attempts = new Map();
export function loginBlocked(key) {
  const a = attempts.get(key);
  return !!a && a.until > Date.now();
}
export function loginFailed(key) {
  const a = attempts.get(key) ?? { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= 5) {
    a.until = Date.now() + 15 * 60 * 1000;
    a.n = 0;
  }
  attempts.set(key, a);
}
export function loginSucceeded(key) {
  attempts.delete(key);
}
