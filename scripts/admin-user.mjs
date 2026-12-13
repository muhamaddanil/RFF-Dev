/**
 * Membuat baris akun admin untuk secret ADMIN_USERS.
 *   npm run admin:user            → tanya username & password (password tidak terlihat saat diketik)
 *   npm run admin:user -- --cloudflare   → sekaligus pasang ke Cloudflare Pages (butuh `npx wrangler login`)
 * Hasilnya (satu baris) ditempel ke Cloudflare Pages → Settings → Variables and Secrets → ADMIN_USERS.
 * Beberapa akun: tulis satu akun per baris. Password TIDAK disimpan — hanya hash-nya.
 */
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';
import { spawnSync } from 'node:child_process';

const ITER = 100000;

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        if (s.includes(question)) rl.output.write(s);
        else rl.output.write('*');
      };
    }
    rl.question(question, (a) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(a);
    });
  });
}

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const toCloudflare = process.argv.includes('--cloudflare');
const project = process.env.CF_PAGES_PROJECT || 'radhwa-farm';
const username = (args[0] || (await ask('Username (huruf kecil, tanpa spasi): '))).trim().toLowerCase();
if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
  console.error('Username tidak valid (3–32 karakter: huruf kecil, angka, titik, minus, garis bawah).');
  process.exit(1);
}
const password = await ask('Password (min. 10 karakter): ', true);
if (password.length < 10) {
  console.error('Password terlalu pendek. Gunakan minimal 10 karakter.');
  process.exit(1);
}
const again = await ask('Ulangi password: ', true);
if (again !== password) {
  console.error('Password tidak sama.');
  process.exit(1);
}

const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, key, 256);
const line = `${username}:pbkdf2:${ITER}:${Buffer.from(salt).toString('base64')}:${Buffer.from(bits).toString('base64')}`;

if (toCloudflare) {
  const extra = (await ask('Akun lain yang sudah ada (tempel barisnya, pisahkan dengan ; — kosongkan jika tidak ada): ')).trim();
  const value = [extra, line].filter(Boolean).join(';');
  console.log(`\nMemasang ADMIN_USERS ke proyek Cloudflare Pages "${project}"…`);
  const r = spawnSync('npx', ['--yes', 'wrangler', 'pages', 'secret', 'put', 'ADMIN_USERS', '--project-name', project], { input: value, stdio: ['pipe', 'inherit', 'inherit'] });
  if (r.status === 0) {
    console.log('\nBerhasil. Simpan juga baris berikut di tempat aman (untuk menambah akun lain nanti):\n');
    console.log(line + '\n');
    console.log('Perubahan berlaku setelah deploy berikutnya (Cloudflare → Deployments → Retry deployment, atau push commit baru).');
  } else {
    console.error('\nGagal memasang ke Cloudflare. Tempel baris berikut secara manual ke secret ADMIN_USERS:\n\n' + line + '\n');
  }
} else {
  console.log('\nSalin baris di bawah ini ke secret ADMIN_USERS (beberapa akun pisahkan dengan ;):\n');
  console.log(line + '\n');
}
