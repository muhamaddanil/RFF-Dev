# Pindah Hosting

Website ini adalah **situs statis**: hasil `npm run build` berupa folder `dist/` berisi
HTML, CSS, JS, dan gambar biasa. Semua konten tersimpan sebagai file di repo GitHub
(tanpa database), jadi **tidak ada data yang perlu dimigrasi** — cukup bangun ulang di
penyedia baru.

Yang perlu diperhatikan setiap kali pindah:

1. **Alamat website** — ubah `siteUrl` (admin → Pengaturan Umum → Alamat Website) atau set
   variabel lingkungan `SITE_URL` di hosting baru. Dipakai untuk canonical, sitemap, Open Graph.
2. **Panel admin** — server admin (`functions/api/[[path]].js`) memakai Cloudflare Pages Functions.
   **Website** bisa pindah ke mana saja, tetapi **admin hanya berjalan otomatis di Cloudflare Pages**.
   Pilihan saat pindah:
   - Biarkan proyek Cloudflare Pages tetap ada khusus untuk admin (mis. `admin.domain-anda`), atau
   - Pindahkan fungsi itu ke layanan setara (Netlify Functions / Vercel Functions). Kodenya memakai
     Web API standar (`Request`, `Response`, `fetch`, `crypto.subtle`) sehingga cukup dibungkus
     ulang; secret yang sama (`SESSION_SECRET`, `ADMIN_USERS`, `GITHUB_TOKEN`) dipindahkan.
3. **Header keamanan & redirect** — `public/_headers` dan `public/_redirects` dipahami
   Cloudflare Pages & Netlify. Penyedia lain perlu konfigurasi setara (contoh di bawah).
4. **Auto-deploy** — agar perubahan dari admin otomatis tayang, hosting baru harus
   terhubung ke repo GitHub (Netlify, Vercel, GitHub Pages bisa). Untuk hosting biasa,
   build & upload dilakukan manual atau lewat GitHub Actions.
5. Setelah domain berpindah: perbarui Google Search Console & Google Business Profile.

---

## Netlify
1. **Add new site → Import from Git** → pilih repo.
2. Build command `npm run build`, publish directory `dist`.
3. Environment: `NODE_VERSION=22` (dan opsional `SITE_URL`).
4. `_headers` & `_redirects` langsung berlaku (format sama).
5. Domain: *Domain management → Add domain*; Netlify mengatur www ↔ non-www otomatis.

## Vercel
1. **Add New → Project** → import repo. Framework terdeteksi **Astro**; output `dist`.
2. Environment: `SITE_URL` (opsional). Node 22 dipilih di *Settings → General*.
3. Vercel tidak membaca `_headers`/`_redirects`. Buat `vercel.json` di akar proyek:
   ```json
   {
     "trailingSlash": true,
     "redirects": [
       { "source": "/products/:path*", "destination": "/produk/:path*", "permanent": true },
       { "source": "/katalog", "destination": "/produk/", "permanent": true }
     ],
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
           { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
         ]
       },
       { "source": "/_astro/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
       { "source": "/admin/(.*)", "headers": [{ "key": "X-Robots-Tag", "value": "noindex, nofollow" }] }
     ]
   }
   ```

## GitHub Pages
1. Repo → **Settings → Pages → Source: GitHub Actions**.
2. Buat `.github/workflows/deploy.yml`:
   ```yaml
   name: Deploy
   on:
     push: { branches: [main] }
     workflow_dispatch:
   permissions: { contents: read, pages: write, id-token: write }
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: withastro/action@v3
           with: { node-version: 22 }
           env: { SITE_URL: https://domain-anda }
     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment: { name: github-pages, url: '${{ steps.deployment.outputs.page_url }}' }
       steps:
         - id: deployment
           uses: actions/deploy-pages@v4
   ```
3. Gunakan **custom domain** (Settings → Pages). Tanpa domain sendiri, situs berada di
   sub-folder `/<nama-repo>/` dan perlu opsi `base` tambahan di `astro.config.mjs`.
4. GitHub Pages tidak mendukung header kustom & redirect server — website tetap berjalan,
   hanya tanpa header keamanan tambahan.

## Hosting biasa (cPanel / shared hosting / VPS)
1. Di komputer: `npm install` lalu `SITE_URL=https://domain-anda npm run build`.
2. Upload **isi** folder `dist/` (bukan foldernya) ke `public_html/` lewat File Manager/FTP.
3. Untuk Apache, tambahkan `.htaccess` di `public_html/`:
   ```apache
   ErrorDocument 404 /404.html
   RewriteEngine On
   RewriteCond %{HTTPS} off
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
   RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
   RewriteRule ^products/(.*)$ /produk/$1 [L,R=301]

   <IfModule mod_headers.c>
     Header set X-Content-Type-Options "nosniff"
     Header set Referrer-Policy "strict-origin-when-cross-origin"
     Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
     <FilesMatch "\.(js|css|woff2|webp|avif|jpg|png|svg)$">
       Header set Cache-Control "public, max-age=31536000, immutable"
     </FilesMatch>
   </IfModule>
   ```
   Untuk Nginx: `error_page 404 /404.html;` dan `try_files $uri $uri/ =404;`.
4. **Admin** tidak berjalan di hosting biasa (butuh Pages Functions). Ubah konten lewat admin
   di Cloudflare atau edit file di repo, lalu build & upload ulang. Pilihan: build & upload ulang manual setelah mengubah konten,
   atau buat GitHub Actions yang build lalu upload via FTP (mis. `SamKirkland/FTP-Deploy-Action`).

---

## Kembali ke Cloudflare Pages
Lihat [README.md](README.md) bagian *Deploy ke production*. Semua konfigurasi
(`_headers`, `_redirects`, preset Astro) sudah siap untuk Cloudflare Pages.
