# Panduan Admin Website RFF – Radhwa Family Farm

Panduan ini untuk pengelola website (mis. Pak Sirjon). Tidak perlu keahlian komputer —
cukup ikuti langkahnya satu per satu.

---

## 1. Masuk ke halaman admin

1. Buka browser (Chrome disarankan) di HP atau laptop.
2. Ketik alamat: **`https://ALAMAT-WEBSITE/admin/`** (contoh: `https://radhwafarm.my.id/admin/`).
3. Tekan **Sign In with GitHub**.
4. Masukkan email & kata sandi akun GitHub Anda, lalu tekan **Authorize** (hanya pertama kali).
5. Anda masuk ke dasbor admin. Di sebelah kiri ada menu:
   - ⚙️ **Pengaturan** — nomor WA, alamat, warna tema, SEO, teks beranda
   - 🐔 **Produk** — daftar produk & harga
   - 💬 **Testimoni**, ❓ **FAQ**, 🖼️ **Galeri**, ⭐ **Keunggulan**

> Belum bisa masuk? Pastikan akun GitHub Anda sudah diundang sebagai *collaborator*
> oleh pembuat website, dan undangannya sudah Anda terima (cek email dari GitHub).

---

## 2. Mengubah harga produk

Contoh: harga *Ayam Jantan Dipotong & Dikerja Salah* naik menjadi Rp125.000.

1. Klik **🐔 Produk**.
2. Klik **Ayam Jantan Dipotong & Dikerja Salah**.
3. Pada kolom **Harga**, hapus angka lama lalu ketik **`125000`**
   (angka saja — tanpa "Rp", tanpa titik).
4. Tekan tombol **Save / Simpan** di kanan atas.
5. Tunggu **1–3 menit**, lalu buka website dan *refresh*. Harga baru sudah tampil,
   termasuk di pesan WhatsApp otomatis.

**Stok habis?** Ubah **Status Stok** menjadi **Habis**. Tombol di website otomatis
berubah menjadi **"Tanya Ketersediaan"**. Jika stok sedikit, pilih **Stok Terbatas**.

---

## 3. Menambah produk baru

1. Klik **🐔 Produk** → tombol **New / Baru**.
2. Isi kolom-kolom berikut:

| Kolom | Contoh isian | Keterangan |
|---|---|---|
| Nama Produk | Ayam Kampung Bakar | Nama yang tampil di website |
| Slug | `ayam-kampung-bakar` | Huruf kecil & tanda minus. Menjadi alamat `/produk/ayam-kampung-bakar/`. **Jangan diubah** setelah tayang |
| Kategori | Olahan | Ayam Hidup / Ayam Potong / Olahan / Lainnya |
| Harga | `135000` | Angka saja. Kosongkan → tampil "Tanya harga" |
| Satuan | ekor | ekor / botol / butir / rak / kg / … |
| Label Harga | mulai dari | Opsional |
| Deskripsi Singkat | Ayam kampung bakar bumbu… | 1–2 kalimat |
| Foto Utama | (unggah foto) | Lihat tips foto di bawah |
| Status Stok | Tersedia | |
| Tampilkan di Beranda | ✅ | Muncul di bagian "Produk Unggulan" |
| Urutan Tampil | 8 | Angka kecil tampil lebih dulu |
| Deskripsi Lengkap | (tulis bebas) | Tampil di halaman detail produk |

3. Tekan **Save / Simpan**. Produk baru tayang dalam 1–3 menit.

**Menghapus produk:** buka produknya → menu titik tiga / tombol **Delete** → konfirmasi.

---

## 4. Mengganti foto

1. Buka produk (atau Pengaturan → *Teks Beranda* untuk foto hero/tentang, atau 🖼️ Galeri).
2. Klik kolom foto → **Replace / Ganti** → pilih foto dari HP/laptop.
3. Isi juga **Keterangan Foto (alt)** jika ada, mis. *"Ayam kampung potong bersih RFF Kendari"*
   — membantu website muncul di Google.
4. Tekan **Save / Simpan**.

Foto otomatis diperkecil & dikompres sebelum diunggah, lalu website membuat versi
ringan (WebP/AVIF) agar cepat dibuka di HP. Meski begitu, sebaiknya foto **di bawah 5 MB**.
Jika foto sangat besar, kecilkan dulu di <https://squoosh.app> atau <https://tinypng.com>.

### Tips foto produk yang bagus 📸
- **Cahaya alami**: foto di luar ruangan pagi/sore atau dekat jendela. Hindari lampu kuning & flash.
- **Latar bersih**: alas kayu, daun pisang, atau kain polos. Singkirkan barang yang tidak perlu.
- **Mendatar (landscape) 4:3**: pegang HP menyamping. Produk di tengah, sisakan ruang di pinggir.
- **Fokus & tidak goyang**: ketuk layar pada produk sebelum memotret.
- **Jujur**: foto ayam & produk asli dari peternakan sendiri — pelanggan lebih percaya.
- **Ayam hidup**: potret saat ayam tenang, dari samping, sejajar mata ayam.
- **Ayam potong / parende**: wadah bersih, tambahkan hiasan sederhana (daun, jeruk nipis, cabai).
- Ukuran ideal: minimal **1200 px** lebar (semua HP sekarang sudah cukup).

---

## 5. Mengubah nomor WhatsApp & template pesan

1. ⚙️ **Pengaturan** → **Pengaturan Umum**.
2. **Nomor WhatsApp**: tulis seperti biasa, mis. `081140002003`. Website otomatis
   mengubahnya menjadi format `wa.me/6281140002003`.
3. **Nama Pemilik / Admin WA**: mis. `Pak Sirjon`.
4. **Template Pesan WA**: kalimat yang otomatis terisi saat pelanggan menekan tombol.
   Gunakan kode berikut, nanti diganti otomatis:
   - `{produk}` → nama produk · `{harga}` → harga · `{satuan}` → ekor/botol/…
   - `{pemilik}` → nama pemilik · `{usaha}` → nama usaha
   - Tanda `*…*` membuat tulisan **tebal** di WhatsApp.

   Contoh: `Halo {pemilik}, saya mau pesan *{produk}* ({harga}) dari website RFF. Apakah masih tersedia?`
5. Tekan **Save / Simpan**.

Di halaman yang sama Anda juga bisa mengubah alamat, **koordinat Google Maps**,
jam operasional, area antar, dan link Instagram/Facebook/TikTok
(ikon sosmed baru muncul setelah link diisi lengkap, diawali `https://`).

---

## 6. Mengubah warna & tampilan

1. ⚙️ **Pengaturan** → **Tema & Tampilan**.
2. Klik kotak warna untuk memilih warna baru (warna utama bawaan: ungu `#6B21A8`).
   - *Warna Utama*: tombol, label, aksen judul
   - *Warna Kedua*: gradasi & dekorasi
   - *Warna Aksen*: kuning telur/emas (tombol WhatsApp di hero, angka langkah)
3. Pilih **Font Isi**, **Font Judul**, dan **Sudut Membulat**.
4. Tekan **Save / Simpan**.

> Tips: pilih warna utama yang **gelap** agar tulisan putih di tombol tetap mudah dibaca.
> Jika hasilnya kurang cocok, kembalikan ke kode warna bawaan di atas.

**Mengatur bagian beranda:** ⚙️ Pengaturan → **Susunan Beranda**. Geser (drag) untuk
mengubah urutan, matikan **Tampilkan** untuk menyembunyikan suatu bagian.

**Mengubah teks beranda** (judul hero, cerita "Tentang RFF", langkah cara pesan, dll.):
⚙️ Pengaturan → **Teks Beranda**.

---

## 7. Testimoni, FAQ, Galeri, Keunggulan

- **💬 Testimoni** — hanya masukkan **testimoni asli** dari pelanggan, sebaiknya dengan
  izin mereka (boleh dari chat WhatsApp). Testimoni contoh bawaan sengaja disembunyikan.
  Bagian Testimoni di beranda otomatis muncul setelah ada minimal satu testimoni yang
  **Tampilkan di Website** = aktif.
- **❓ FAQ** — pertanyaan yang sering ditanyakan pelanggan. Juga membantu tampil di Google.
- **🖼️ Galeri** — foto suasana peternakan. Isi *Teks Alternatif* untuk SEO.
- **⭐ Keunggulan** — poin-poin kelebihan RFF, pilih ikon yang sesuai.

---

## 8. SEO (agar mudah ditemukan di Google)

⚙️ Pengaturan → **SEO (Google)**:
- **Judul Beranda** & **Deskripsi Beranda** — teks yang muncul di hasil pencarian Google.
  Sertakan kata seperti *ayam kampung Kendari*.
- **Kode Verifikasi Google Search Console** — isi jika diminta oleh pembuat website.

Tips: tulis deskripsi produk yang lengkap dan alami (sebut "Kendari", "ayam kampung",
cara penyajian), dan minta pelanggan memberi ulasan di **Google Maps / Google Business Profile**.

---

## 9. Berapa lama perubahan tampil?

| Langkah | Waktu |
|---|---|
| Tekan Save di admin | tersimpan seketika ke GitHub |
| Website dibangun ulang otomatis (Cloudflare Pages) | ± 1–3 menit |
| Tampil di browser | *refresh* halaman (tarik layar ke bawah di HP) |
| Muncul di hasil Google | beberapa hari – minggu (diatur Google) |

**Perubahan belum muncul setelah 5 menit?**
- Refresh halaman / buka di mode penyamaran (incognito).
- Kemungkinan ada isian yang salah format (mis. harga diisi "Rp 120.000"). Website lama
  tetap tayang dengan aman. Perbaiki isiannya, atau hubungi pembuat website untuk cek
  menu *Deployments* di Cloudflare.

---

## 10. Hal yang sebaiknya TIDAK dilakukan
- Jangan mengubah **Slug** produk yang sudah tayang (link lama di Google akan rusak).
- Jangan mengubah **Alamat Website** kecuali sedang pindah domain.
- Jangan memasukkan testimoni karangan — merusak kepercayaan & melanggar aturan Google.
- Jangan membagikan kata sandi GitHub ke orang lain; tambahkan mereka sebagai collaborator.
