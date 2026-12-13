# RFF – Radhwa Family Farm · Website Resmi

Website landing page & katalog ayam kampung **RFF – Radhwa Family Farm**, Lepo-Lepo, Kendari.

- **Astro 7** (static site) + **Tailwind CSS v4** + TypeScript
- **Panel admin sendiri** di `/admin` — login username + password, semua konten & teks bisa diedit.
  Konten tetap berupa file JSON/Markdown di repo ini (tanpa database).
- Hosting **Cloudflare Pages** (gratis), auto-deploy setiap ada perubahan dari admin
- Tidak ada keranjang/checkout: semua pesanan lewat **WhatsApp**

> Panduan untuk pengelola (non-teknis): **[PANDUAN-ADMIN.md](PANDUAN-ADMIN.md)**
> Pindah ke hosting lain: **[PINDAH-HOSTING.md](PINDAH-HOSTING.md)**

---

## 1. Menjalankan di komputer

Butuh **Node.js 22.12 atau lebih baru** (lihat `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321  (otomatis reload saat file diubah)
npm run build      # hasil website statis di folder dist/
npm run preview    # menjalankan hasil build secara lokal
npm run check      # cek tipe TypeScript & Astro (opsional)
```

**Admin lokal** (tanpa Cloudflare, perubahan langsung ditulis ke file proyek):
```bash
cp .dev.vars.example .dev.vars   # isi SESSION_SECRET & ADMIN_USERS (npm run admin:user)
npm run build && npm run admin:dev   # http://localhost:8788/admin/
```

Gambar contoh (ilustrasi bertanda "Foto contoh") dibuat dengan
`node scripts/generate-placeholders.mjs` — ganti dengan foto asli lewat admin.

## 2. Struktur proyek

```
src/
  content/
    produk/*.md          satu file per produk (frontmatter + deskripsi lengkap)
    testimoni/*.json     faq/*.json   galeri/*.json   keunggulan/*.json
  content.config.ts      schema Zod: validasi semua konten saat build
  data/
    settings.json        nama usaha, WA, template pesan, alamat, koordinat, jam buka, sosmed
    theme.json           warna, font, radius  → dirender sebagai CSS variables
    seo.json             meta title/description, keywords, OG image, verifikasi GSC
    sections.json        on/off & urutan section beranda
    home.json            teks-teks beranda (hero, tentang, cara pesan, dst.)
  assets/uploads/        semua foto dari admin (dioptimasi otomatis ke AVIF/WebP)
  components/            Header, Footer, ProductCard, WhatsAppButton, sections/…
  layouts/BaseLayout.astro   <head> SEO, Open Graph, geo meta, JSON-LD LocalBusiness
  lib/
    site.ts              membaca & memvalidasi src/data/*.json
    whatsapp.ts          normalisasi nomor, link wa.me, template pesan
    schema.ts            JSON-LD: Store, WebSite, Product+Offer, FAQPage, BreadcrumbList, ItemList
    images.ts fonts.ts format.ts content.ts brand-icon.ts
  pages/
    index.astro          beranda (section dirender sesuai sections.json)
    produk/index.astro   katalog + filter kategori
    produk/[slug].astro  halaman detail per produk
    admin/index.astro    panel admin (antarmuka di src/admin/*.ts)
    404.astro  robots.txt.ts  favicon.ico.ts  icon-[size].png.ts  site.webmanifest.ts
  admin/                 panel admin: form otomatis (schema.ts = daftar menu & kolom isian)
  data/pages.json        teks katalog, detail produk, 404, footer, label tombol
functions/api/[[path]].js  server admin (Cloudflare Pages Functions): login, baca/tulis konten ke GitHub
scripts/admin-user.mjs     membuat akun admin (hash password)
scripts/admin-dev.mjs      menjalankan admin secara lokal
public/
  _headers  _redirects                  header keamanan/cache & redirect (Cloudflare/Netlify)
```

**Prinsip:** tidak ada warna, teks, harga, atau kontak yang di-hardcode di komponen —
semua dibaca dari `src/data/*` dan `src/content/*`, sehingga bisa diubah dari admin.
Jika ada isian yang salah (mis. warna bukan HEX), build gagal dengan pesan jelas dan
**website lama tetap tayang**.

### Catatan teknis
- **Foto disimpan di `src/assets/uploads/`**, bukan `public/uploads/`, agar bisa diproses
  `astro:assets` (AVIF/WebP, beberapa ukuran, width/height eksplisit, lazy-load).
  Panel admin juga mengompres foto ke WebP maks. 1920 px di browser sebelum diunggah. Path lama
  `/uploads/…` tetap dikenali.
- **Font** di-self-host dari Fontsource; hanya font yang dipilih admin (subset latin)
  yang dimuat dan di-preload.
- **JavaScript** hanya untuk menu mobile, filter kategori, dan animasi scroll
  (semua teks sudah ada di HTML hasil build). FAQ memakai `<details>` tanpa JS.
- **Domain** diambil dari `SITE_URL` (variabel lingkungan) atau field *Alamat Website*
  di admin (`settings.json → siteUrl`). Ganti domain cukup di salah satunya.
- Versi Astro dikunci di 7.3.x karena Node lokal saat dibuat (22.20). Setelah Node
  diperbarui ke ≥ 22.23, boleh `npm install astro@latest @astrojs/sitemap@latest`.
  `npm audit` melaporkan peringatan *moderate* pada Astro/svgo yang diperbaiki di versi
  lebih baru; tidak berdampak pada situs statis ini (tidak memakai adapter server).

## 3. Deploy ke production (langkah demi langkah)

### 3.1 Repo GitHub
```bash
git init -b main          # sudah dilakukan
git add . && git commit -m "Website RFF"
# buat repo kosong di github.com (mis. radhwa-farm), lalu:
git remote add origin https://github.com/NAMA_AKUN/NAMA_REPO.git
git push -u origin main
```

### 3.2 Cloudflare Pages
1. Login [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pilih repo → **Framework preset: Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variables: `NODE_VERSION` = `22` (dan opsional `SITE_URL` = `https://domain-anda`)
3. **Save and Deploy**. Branch produksi: `main` (auto-deploy setiap commit, termasuk dari admin).
4. Website tayang di `https://NAMA-PROYEK.pages.dev`. Masukkan alamat ini ke `siteUrl` di
   `src/data/settings.json` (atau variabel `SITE_URL`).

### 3.3 Panel admin (login username + password)
Panel admin berjalan di Cloudflare Pages Functions (`functions/api/`). Saat menyimpan, server
menulis commit ke GitHub memakai token rahasia milik website → Cloudflare membangun ulang situs.
Pengelola **tidak perlu akun GitHub**.

Isi 3 secret di Cloudflare → Workers & Pages → proyek → **Settings → Variables and Secrets**
(tipe *Secret*, environment *Production*):

| Nama | Isi |
|---|---|
| `SESSION_SECRET` | teks acak ≥ 32 karakter (sudah dipasang) |
| `ADMIN_USERS` | hasil `npm run admin:user` — satu akun per baris / dipisah `;` |
| `GITHUB_TOKEN` | fine-grained token GitHub (lihat di bawah) |

Opsional: `GITHUB_REPO` (default `muhamaddanil/RFF-Dev`), `GITHUB_BRANCH` (default `main`).

**Membuat `GITHUB_TOKEN`:** GitHub → Settings → Developer settings → **Fine-grained tokens** →
Generate new token → *Repository access: Only select repositories* → `RFF-Dev` →
*Permissions*: **Contents: Read and write** (opsional **Deployments: Read** dan **Commit statuses: Read**
untuk status "website sedang diperbarui") → masa berlaku maks. 1 tahun (catat tanggalnya
untuk diperbarui).

**Menambah / menghapus akun admin:** jalankan `npm run admin:user` (atau
`npm run admin:user -- --cloudflare` untuk langsung memasang), lalu gabungkan dengan baris akun
lama di secret `ADMIN_USERS`. Menghapus baris = akun langsung tidak bisa masuk.
Ganti password = buat baris baru untuk username yang sama, ganti baris lamanya.

Setelah mengubah secret, lakukan **Retry deployment** (atau push commit baru) agar berlaku.

**Keamanan:** password di-hash PBKDF2-SHA256 (100.000 iterasi), sesi berupa cookie
`HttpOnly; Secure; SameSite=Strict` bertanda tangan HMAC (7 hari), proteksi CSRF (cek Origin +
wajib JSON), pembatasan percobaan login, dan server hanya boleh menulis ke `src/content/`,
`src/data/`, `src/assets/uploads/`. Untuk domain sendiri, tambahkan juga aturan
*Rate limiting* Cloudflare untuk `/api/login` (paket gratis menyediakan 1 aturan).

### 3.4 Domain sendiri (mis. `radhwafarm.my.id`)
1. Cloudflare Pages → proyek → **Custom domains → Set up a domain** → masukkan domain
   utama, ulangi untuk `www.` (HTTPS aktif otomatis).
2. Pilih satu alamat kanonik (disarankan tanpa `www`). Buat redirect:
   Cloudflare → domain → **Rules → Redirect Rules → template "Redirect from WWW to root"**
   (301, pertahankan path & query).
3. Perbarui `siteUrl` di `src/data/settings.json` (atau variabel `SITE_URL`).

### 3.5 Header keamanan & cache
Sudah disiapkan di `public/_headers`: HSTS, X-Content-Type-Options, Referrer-Policy,
Permissions-Policy, CSP (mengizinkan embed Google Maps & Cloudflare Web Analytics),
`noindex` + tanpa cache untuk `/admin`, dan
cache 1 tahun untuk aset ber-hash di `/_astro/`. Cek dengan <https://securityheaders.com>.

### 3.6 Google Search Console
1. <https://search.google.com/search-console> → **Add property**.
   - *Domain* (disarankan): verifikasi lewat **DNS TXT** — Cloudflare dapat menambahkannya otomatis.
   - *URL prefix*: pilih **HTML tag**, salin nilai `content="…"` ke admin → **SEO → Kode Verifikasi**.
2. Menu **Sitemaps** → kirim `sitemap-index.xml`.
3. **URL Inspection** → minta pengindeksan beranda & halaman produk.

### 3.7 Google Business Profile (penting untuk SEO lokal)
- [ ] Buat profil di <https://business.google.com> dengan nama **persis**: `RFF – Radhwa Family Farm`
- [ ] Kategori utama: *Peternakan unggas* / *Toko unggas*; tambahan: *Toko makanan*
- [ ] Alamat **persis sama** dengan website: Jln. Pelita, Tawang Alun, Lepo-Lepo, Kendari, Sulawesi Tenggara
- [ ] Nomor telepon sama: 0811-4000-2003 — konsistensi **NAP** (Name, Address, Phone)
- [ ] Pin peta tepat di lokasi peternakan; salin koordinatnya ke admin (Latitude/Longitude)
- [ ] Jam buka sama dengan di website; area layanan: Kota Kendari
- [ ] Website: `https://domain-anda`; tombol chat/WhatsApp jika tersedia
- [ ] Unggah ≥ 10 foto asli (kandang, ayam, produk, papan nama)
- [ ] Tambahkan produk & harga, minta pelanggan memberi ulasan
- [ ] Salin link "Bagikan" profil ke admin → *Link Google Maps*

### 3.8 Analitik
Cloudflare Pages → proyek → **Metrics → Web Analytics → Enable** (gratis, tanpa cookie,
otomatis disisipkan). Alternatif: buat situs di Cloudflare Web Analytics dan isi tokennya
di admin → SEO → *Token Cloudflare Web Analytics*.

### 3.9 Uji akhir (checklist)
- [ ] Lighthouse **mobile** (Chrome DevTools) ≥ 95 untuk Performance, Accessibility,
      Best Practices, SEO. Hasil lokal saat dibuat: beranda 97/100/100/100,
      katalog 100/100/100/100, detail produk 97/100/100/100.
- [ ] [Rich Results Test](https://search.google.com/test/rich-results): beranda (LocalBusiness/Store, FAQ),
      halaman produk (Product, Breadcrumb)
- [ ] Uji **semua tombol WhatsApp** di HP (kartu produk, detail, header, hero, footer, tombol melayang)
- [ ] Uji alur admin: login → ubah harga → Simpan → tunggu 1–3 menit → harga di website berubah
- [ ] Bagikan link di WhatsApp → preview gambar & judul muncul
- [ ] `https://domain-anda/robots.txt`, `/sitemap-index.xml`, dan halaman 404 tampil benar

## 4. Sebelum go-live (wajib diisi pemilik)
- Koordinat peternakan di admin (saat ini perkiraan area Lepo-Lepo — **harus dicek**)
- Link Instagram / Facebook / TikTok (ikon otomatis muncul setelah diisi)
- Harga & satuan telur ayam kampung (saat ini tampil "Tanya harga")
- Foto asli untuk hero, tentang, produk, galeri (gambar sekarang hanya ilustrasi contoh)
- Testimoni **asli** pelanggan — contoh yang ada disembunyikan (`tampil: false`);
  section Testimoni muncul otomatis setelah ada testimoni yang ditampilkan
- Jam operasional sebenarnya
