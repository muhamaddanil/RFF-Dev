/** Definisi menu & isian panel admin. Ubah di sini untuk menambah kolom baru. */
import type { Field, Option } from './form';
import { KATEGORI, STATUS, SATUAN, IKON, SECTION_IDS, SECTION_LABELS, DAYS, DAY_LABELS, FONT_BODY, FONT_HEADING } from '../lib/constants';

const opts = (arr: readonly string[]): Option[] => arr.map((v) => ({ value: v, label: v }));
const IKON_LABEL: Record<string, string> = {
  ayam: 'Ayam', daun: 'Daun (alami)', truk: 'Truk (antar)', pisau: 'Pisau (dipotong)', perisai: 'Perisai (halal/aman)', rumah: 'Rumah (keluarga)',
  telur: 'Telur', hati: 'Hati', jam: 'Jam', bintang: 'Bintang', chat: 'Chat', pin: 'Lokasi', phone: 'Telepon',
};
const ikonOptions = IKON.map((v) => ({ value: v, label: IKON_LABEL[v] ?? v }));
const PHOTO_TIP = 'Foto akan otomatis dikecilkan & dikompres. Pakai foto asli yang terang dan jelas.';
const heading = (eyebrowHint = true): Field[] => [
  { type: 'text', name: 'eyebrow', label: 'Label kecil di atas judul', half: true, hint: eyebrowHint ? 'Kosongkan untuk menyembunyikan.' : undefined },
  { type: 'text', name: 'title', label: 'Judul', required: true, half: true },
  { type: 'textarea', name: 'subtitle', label: 'Sub-judul', rows: 2 },
];

export interface FilePage {
  kind: 'file';
  id: string;
  label: string;
  icon: string;
  group: string;
  description: string;
  path: string;
  fields: Field[];
}
export interface CollectionPage {
  kind: 'collection';
  id: string;
  label: string;
  singular: string;
  icon: string;
  group: string;
  description: string;
  dir: string;
  format: 'md' | 'json';
  titleField: string;
  slugField?: string;
  thumbField?: string;
  subtitle?: (d: any) => string;
  badge?: (d: any) => { text: string; tone: 'green' | 'amber' | 'red' | 'gray' } | null;
  quickEdit?: Field[];
  fields: Field[];
}
export interface DashboardPage {
  kind: 'dashboard';
  id: string;
  label: string;
  icon: string;
  group: string;
  description: string;
}
export type Page = FilePage | CollectionPage | DashboardPage;

export const PAGES: Page[] = [
  { kind: 'dashboard', id: 'ringkasan', label: 'Ringkasan', icon: 'home', group: '', description: 'Jalan pintas & status website.' },

  /* ============ KONTEN ============ */
  {
    kind: 'collection',
    id: 'produk',
    label: 'Produk & Harga',
    singular: 'Produk',
    icon: 'box',
    group: 'Konten',
    description: 'Tambah produk, ubah harga, stok, foto, dan deskripsi.',
    dir: 'src/content/produk',
    format: 'md',
    titleField: 'nama',
    slugField: 'slug',
    thumbField: 'foto',
    subtitle: (d) => `${d.kategori ?? ''} · ${d.harga ? 'Rp' + Number(d.harga).toLocaleString('id-ID') + ' / ' + (d.satuan ?? '') : 'Tanya harga'}`,
    badge: (d) => ({ text: d.status ?? 'Tersedia', tone: d.status === 'Habis' ? 'red' : d.status === 'Stok Terbatas' ? 'amber' : 'green' }),
    quickEdit: [
      { type: 'number', name: 'harga', label: 'Harga (Rp)', min: 0, step: 1000 },
      { type: 'select', name: 'status', label: 'Stok', options: opts(STATUS) },
    ],
    fields: [
      { type: 'text', name: 'nama', label: 'Nama produk', required: true, half: true, placeholder: 'mis. Ayam Kampung Bakar' },
      { type: 'select', name: 'kategori', label: 'Kategori', options: opts(KATEGORI), half: true },
      { type: 'number', name: 'harga', label: 'Harga (angka saja)', min: 0, step: 1000, half: true, hint: 'Contoh: 120000. Kosongkan untuk menampilkan "Tanya harga".' },
      { type: 'select', name: 'satuan', label: 'Satuan', options: opts(SATUAN), half: true, default: 'ekor' },
      { type: 'select', name: 'status', label: 'Status stok', options: opts(STATUS), half: true, hint: '"Habis" mengubah tombol menjadi "Tanya Ketersediaan".' },
      { type: 'text', name: 'labelHarga', label: 'Label di depan harga (opsional)', half: true, placeholder: 'mis. mulai dari' },
      { type: 'textarea', name: 'ringkasan', label: 'Deskripsi singkat', required: true, rows: 2, hint: '1–2 kalimat. Tampil di kartu produk & hasil pencarian Google.' },
      { type: 'image', name: 'foto', label: 'Foto utama', required: true, hint: `Foto mendatar (4:3). ${PHOTO_TIP}` },
      { type: 'list', name: 'galeri', label: 'Foto tambahan', of: { type: 'image', label: 'Foto' }, hint: 'Tampil di halaman detail produk.' },
      { type: 'markdown', name: '__body', label: 'Deskripsi lengkap', hint: 'Tampil di halaman detail produk. Gunakan tombol "• Daftar" untuk poin-poin.' },
      { type: 'boolean', name: 'unggulan', label: 'Tampilkan di beranda (Produk Unggulan)', half: true },
      { type: 'number', name: 'urutan', label: 'Urutan tampil', half: true, default: 10, hint: 'Angka kecil tampil lebih dulu.' },
      {
        type: 'group',
        label: 'Lanjutan (opsional)',
        collapsed: true,
        fields: [
          { type: 'text', name: 'slug', label: 'Alamat halaman (slug)', required: true, pattern: /^[a-z0-9]+(-[a-z0-9]+)*$/, patternMsg: 'huruf kecil, angka, dan tanda minus saja', hint: 'Menjadi /produk/slug/. Terisi otomatis dari nama. Jangan diubah setelah produk tayang.' },
          { type: 'textarea', name: 'pesanWa', label: 'Pesan WhatsApp khusus', rows: 2, hint: 'Kosongkan untuk memakai template bawaan. Kode: {produk} {harga} {satuan} {pemilik}' },
          { type: 'text', name: 'seoTitle', label: 'Judul di Google', hint: 'Kosongkan agar dibuat otomatis.' },
          { type: 'textarea', name: 'seoDescription', label: 'Deskripsi di Google', rows: 2 },
        ],
      },
    ],
  },
  {
    kind: 'collection',
    id: 'keunggulan',
    label: 'Keunggulan',
    singular: 'Keunggulan',
    icon: 'star',
    group: 'Konten',
    description: 'Poin-poin kelebihan RFF di beranda.',
    dir: 'src/content/keunggulan',
    format: 'json',
    titleField: 'judul',
    subtitle: (d) => d.deskripsi ?? '',
    fields: [
      { type: 'text', name: 'judul', label: 'Judul', required: true, half: true },
      { type: 'select', name: 'ikon', label: 'Ikon', options: ikonOptions, half: true },
      { type: 'textarea', name: 'deskripsi', label: 'Penjelasan singkat', rows: 2 },
      { type: 'number', name: 'urutan', label: 'Urutan', half: true, default: 10 },
    ],
  },
  {
    kind: 'collection',
    id: 'testimoni',
    label: 'Testimoni',
    singular: 'Testimoni',
    icon: 'chat',
    group: 'Konten',
    description: 'Ulasan pelanggan. Hanya masukkan testimoni asli.',
    dir: 'src/content/testimoni',
    format: 'json',
    titleField: 'nama',
    thumbField: 'foto',
    subtitle: (d) => d.pesan ?? '',
    badge: (d) => (d.tampil === false ? { text: 'Disembunyikan', tone: 'gray' } : { text: 'Tampil', tone: 'green' }),
    fields: [
      { type: 'note', label: 'Hanya masukkan testimoni ASLI dari pelanggan (sebaiknya dengan izin mereka). Testimoni karangan merusak kepercayaan dan melanggar aturan Google.' },
      { type: 'text', name: 'nama', label: 'Nama pelanggan', required: true, half: true },
      { type: 'text', name: 'lokasi', label: 'Asal / lokasi', half: true, placeholder: 'mis. Baruga, Kendari' },
      { type: 'textarea', name: 'pesan', label: 'Isi testimoni', required: true, rows: 3 },
      { type: 'number', name: 'rating', label: 'Rating (1–5)', min: 1, max: 5, half: true, default: 5 },
      { type: 'number', name: 'urutan', label: 'Urutan', half: true, default: 10 },
      { type: 'image', name: 'foto', label: 'Foto pelanggan (opsional)' },
      { type: 'boolean', name: 'tampil', label: 'Tampilkan di website', default: true },
    ],
  },
  {
    kind: 'collection',
    id: 'faq',
    label: 'FAQ',
    singular: 'Pertanyaan',
    icon: 'help',
    group: 'Konten',
    description: 'Pertanyaan yang sering diajukan pelanggan.',
    dir: 'src/content/faq',
    format: 'json',
    titleField: 'pertanyaan',
    subtitle: (d) => d.jawaban ?? '',
    badge: (d) => (d.tampil === false ? { text: 'Disembunyikan', tone: 'gray' } : null),
    fields: [
      { type: 'text', name: 'pertanyaan', label: 'Pertanyaan', required: true },
      { type: 'textarea', name: 'jawaban', label: 'Jawaban', required: true, rows: 4, hint: 'Pisahkan paragraf dengan baris kosong.' },
      { type: 'number', name: 'urutan', label: 'Urutan', half: true, default: 10 },
      { type: 'boolean', name: 'tampil', label: 'Tampilkan di website', half: true, default: true },
    ],
  },
  {
    kind: 'collection',
    id: 'galeri',
    label: 'Galeri Foto',
    singular: 'Foto',
    icon: 'image',
    group: 'Konten',
    description: 'Foto suasana peternakan di beranda.',
    dir: 'src/content/galeri',
    format: 'json',
    titleField: 'judul',
    thumbField: 'foto',
    subtitle: (d) => d.alt ?? '',
    fields: [
      { type: 'image', name: 'foto', label: 'Foto', required: true, hint: PHOTO_TIP },
      { type: 'text', name: 'judul', label: 'Keterangan foto', required: true, half: true },
      { type: 'number', name: 'urutan', label: 'Urutan', half: true, default: 10 },
      { type: 'text', name: 'alt', label: 'Penjelasan isi foto (untuk Google)', placeholder: 'mis. Ayam kampung diumbar di peternakan RFF Kendari' },
    ],
  },

  /* ============ TEKS HALAMAN ============ */
  {
    kind: 'file',
    id: 'teks-beranda',
    label: 'Teks Beranda',
    icon: 'layout',
    group: 'Teks Halaman',
    description: 'Semua judul, paragraf, dan tombol di halaman beranda.',
    path: 'src/data/home.json',
    fields: [
      {
        type: 'group',
        name: 'hero',
        label: 'Bagian paling atas (Hero)',
        fields: [
          { type: 'text', name: 'badge', label: 'Label kecil di atas judul' },
          { type: 'text', name: 'title', label: 'Judul utama', required: true, hint: 'Judul terpenting untuk Google. Sertakan "ayam kampung" dan "Kendari".' },
          { type: 'textarea', name: 'subtitle', label: 'Paragraf', rows: 3 },
          { type: 'image', name: 'image', label: 'Foto besar', hint: `Foto mendatar, minimal 1600 px lebar. ${PHOTO_TIP}` },
          { type: 'text', name: 'imageAlt', label: 'Penjelasan isi foto (untuk Google)' },
          { type: 'text', name: 'ctaPrimary', label: 'Tombol produk', half: true },
          { type: 'text', name: 'ctaWhatsapp', label: 'Tombol WhatsApp', half: true },
          { type: 'text', name: 'floatingTitle', label: 'Teks kotak kecil di foto', half: true, hint: 'Di bawahnya tampil "Area pengantaran".' },
          { type: 'objects', name: 'stats', label: 'Kotak keunggulan singkat (maks. 3)', maxItems: 3, summary: (s) => `${s.value ?? ''} — ${s.label ?? ''}`, fields: [
            { type: 'text', name: 'value', label: 'Teks besar', half: true },
            { type: 'text', name: 'label', label: 'Keterangan', half: true },
          ] },
        ],
      },
      { type: 'group', name: 'keunggulan', label: 'Bagian Keunggulan', collapsed: true, fields: heading() },
      { type: 'group', name: 'produk', label: 'Bagian Produk Unggulan', collapsed: true, fields: [...heading(), { type: 'text', name: 'allButton', label: 'Tombol "lihat semua"', hint: 'Boleh pakai {jumlah} untuk jumlah produk.' }] },
      {
        type: 'group', name: 'tentang', label: 'Bagian Tentang RFF', collapsed: true, fields: [
          { type: 'text', name: 'eyebrow', label: 'Label kecil di atas judul', half: true },
          { type: 'text', name: 'title', label: 'Judul', required: true, half: true },
          { type: 'textarea', name: 'body', label: 'Cerita usaha', rows: 8, hint: 'Pisahkan paragraf dengan baris kosong.' },
          { type: 'image', name: 'image', label: 'Foto' },
          { type: 'text', name: 'imageAlt', label: 'Penjelasan isi foto' },
          { type: 'text', name: 'badgeText', label: 'Teks kotak ungu di foto', hint: 'Kosongkan untuk menyembunyikan.' },
          { type: 'list', name: 'points', label: 'Poin-poin (centang)', of: { type: 'text', label: 'Poin' } },
        ],
      },
      {
        type: 'group', name: 'caraPesan', label: 'Bagian Cara Pesan', collapsed: true, fields: [
          ...heading(),
          { type: 'objects', name: 'steps', label: 'Langkah-langkah', summary: (s, i) => `${i + 1}. ${s.title ?? ''}`, fields: [
            { type: 'text', name: 'title', label: 'Judul langkah' },
            { type: 'textarea', name: 'text', label: 'Penjelasan', rows: 2 },
          ] },
          { type: 'text', name: 'button', label: 'Teks tombol' },
        ],
      },
      { type: 'group', name: 'testimoni', label: 'Bagian Testimoni', collapsed: true, fields: heading() },
      { type: 'group', name: 'galeri', label: 'Bagian Galeri', collapsed: true, fields: heading() },
      { type: 'group', name: 'faq', label: 'Bagian FAQ', collapsed: true, fields: [...heading(), { type: 'text', name: 'button', label: 'Teks tombol WhatsApp' }] },
      {
        type: 'group', name: 'lokasi', label: 'Bagian Lokasi', collapsed: true, fields: [
          ...heading(),
          { type: 'text', name: 'addressTitle', label: 'Judul alamat', half: true },
          { type: 'text', name: 'hoursTitle', label: 'Judul jam operasional', half: true },
          { type: 'text', name: 'phoneTitle', label: 'Judul telepon', half: true },
          { type: 'text', name: 'waButton', label: 'Tombol WhatsApp', half: true },
          { type: 'text', name: 'mapButton', label: 'Tombol petunjuk arah', half: true },
        ],
      },
    ],
  },
  {
    kind: 'file',
    id: 'teks-lain',
    label: 'Teks Halaman Lain',
    icon: 'file',
    group: 'Teks Halaman',
    description: 'Katalog, detail produk, halaman 404, footer, dan label tombol.',
    path: 'src/data/pages.json',
    fields: [
      {
        type: 'group', name: 'katalog', label: 'Halaman Katalog (/produk)', fields: [
          { type: 'text', name: 'title', label: 'Judul halaman', required: true },
          { type: 'textarea', name: 'intro', label: 'Paragraf pembuka', rows: 3 },
          { type: 'text', name: 'bulkTitle', label: 'Judul kotak pesanan banyak', hint: 'Kosongkan untuk menyembunyikan kotak.' },
          { type: 'textarea', name: 'bulkText', label: 'Teks kotak pesanan banyak', rows: 2 },
          { type: 'text', name: 'bulkButton', label: 'Tombol kotak pesanan banyak' },
        ],
      },
      {
        type: 'group', name: 'produk', label: 'Halaman Detail Produk', collapsed: true, fields: [
          { type: 'text', name: 'priceNote', label: 'Catatan di bawah harga' },
          { type: 'text', name: 'backButton', label: 'Tombol kembali', half: true },
          { type: 'text', name: 'descTitle', label: 'Judul deskripsi', half: true, hint: '{produk} = nama produk' },
          { type: 'text', name: 'relatedTitle', label: 'Judul produk lainnya' },
          { type: 'objects', name: 'features', label: 'Poin keunggulan di kotak harga', summary: (f) => f.teks ?? '', fields: [
            { type: 'select', name: 'ikon', label: 'Ikon', options: ikonOptions, half: true },
            { type: 'text', name: 'teks', label: 'Teks', half: true },
          ] },
        ],
      },
      {
        type: 'group', name: 'notFound', label: 'Halaman Tidak Ditemukan (404)', collapsed: true, fields: [
          { type: 'text', name: 'title', label: 'Judul' },
          { type: 'textarea', name: 'text', label: 'Teks', rows: 2 },
          { type: 'text', name: 'homeButton', label: 'Tombol beranda', half: true },
          { type: 'text', name: 'catalogButton', label: 'Tombol produk', half: true },
          { type: 'text', name: 'waButton', label: 'Tombol WhatsApp', half: true },
        ],
      },
      {
        type: 'group', name: 'footer', label: 'Footer (bagian paling bawah)', collapsed: true, fields: [
          { type: 'text', name: 'contactTitle', label: 'Judul kontak', half: true },
          { type: 'text', name: 'hoursTitle', label: 'Judul jam buka', half: true },
          { type: 'text', name: 'menuTitle', label: 'Judul menu', half: true },
          { type: 'text', name: 'linkHome', label: 'Link Beranda', half: true },
          { type: 'text', name: 'linkCatalog', label: 'Link Katalog', half: true },
          { type: 'text', name: 'linkHowTo', label: 'Link Cara Pesan', half: true },
          { type: 'text', name: 'linkFaq', label: 'Link FAQ', half: true },
          { type: 'text', name: 'linkLocation', label: 'Link Lokasi', half: true },
          { type: 'text', name: 'copyright', label: 'Teks hak cipta', hint: 'Tampil setelah "© tahun Nama Usaha."' },
          { type: 'text', name: 'bottomText', label: 'Teks paling bawah' },
        ],
      },
      {
        type: 'group', name: 'labels', label: 'Label Tombol & Menu', collapsed: true, fields: [
          { type: 'text', name: 'orderWa', label: 'Tombol pesan produk', half: true },
          { type: 'text', name: 'askStock', label: 'Tombol produk habis', half: true },
          { type: 'text', name: 'headerWa', label: 'Tombol WA di menu atas', half: true },
          { type: 'text', name: 'chatWa', label: 'Tombol chat umum', half: true },
          { type: 'text', name: 'askPrice', label: 'Teks jika harga kosong', half: true },
          { type: 'text', name: 'filterAll', label: 'Filter "semua kategori"', half: true },
          { type: 'text', name: 'emptyCategory', label: 'Teks kategori kosong' },
          { type: 'text', name: 'navProduk', label: 'Menu: Produk', half: true },
          { type: 'text', name: 'navTentang', label: 'Menu: Tentang', half: true },
          { type: 'text', name: 'navTestimoni', label: 'Menu: Testimoni', half: true },
          { type: 'text', name: 'navFaq', label: 'Menu: FAQ', half: true },
          { type: 'text', name: 'navKontak', label: 'Menu: Kontak', half: true },
        ],
      },
    ],
  },

  /* ============ PENGATURAN ============ */
  {
    kind: 'file',
    id: 'identitas',
    label: 'Identitas & Logo',
    icon: 'id',
    group: 'Pengaturan',
    description: 'Nama usaha, tagline, logo, favicon, media sosial.',
    path: 'src/data/settings.json',
    fields: [
      { type: 'text', name: 'businessName', label: 'Nama usaha', required: true, half: true },
      { type: 'text', name: 'shortName', label: 'Singkatan (logo teks)', required: true, half: true, hint: 'mis. RFF' },
      { type: 'text', name: 'logoSubtitle', label: 'Teks kecil di bawah nama (logo)', half: true },
      { type: 'text', name: 'tagline', label: 'Tagline', half: true },
      { type: 'image', name: 'logo', label: 'Logo (opsional)', hint: 'PNG/WebP latar transparan. Kosongkan untuk memakai logo teks.' },
      { type: 'image', name: 'favicon', label: 'Ikon tab browser (opsional)', hint: 'Gambar persegi minimal 512×512. Kosongkan untuk ikon otomatis.' },
      {
        type: 'group', name: 'social', label: 'Media sosial', hint: 'Tempel link lengkap (https://…). Ikon muncul otomatis bila diisi.', fields: [
          { type: 'text', name: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/…', pattern: /^https?:\/\//, patternMsg: 'harus diawali https://' },
          { type: 'text', name: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/…', pattern: /^https?:\/\//, patternMsg: 'harus diawali https://' },
          { type: 'text', name: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@…', pattern: /^https?:\/\//, patternMsg: 'harus diawali https://' },
        ],
      },
    ],
  },
  {
    kind: 'file',
    id: 'whatsapp',
    label: 'WhatsApp',
    icon: 'whatsapp',
    group: 'Pengaturan',
    description: 'Nomor WhatsApp dan pesan otomatis.',
    path: 'src/data/settings.json',
    fields: [
      { type: 'text', name: 'whatsapp', label: 'Nomor WhatsApp', required: true, half: true, pattern: /^[0-9+\-\s]{9,18}$/, patternMsg: 'isi nomor saja, mis. 081140002003', hint: 'Tulis seperti biasa: 081140002003' },
      { type: 'text', name: 'ownerName', label: 'Nama penerima chat', half: true, hint: 'Dipakai di pesan, mis. "Pak Sirjon".' },
      { type: 'note', label: 'Kode yang bisa dipakai di pesan: {produk} = nama produk, {harga} = harga, {satuan} = ekor/botol, {pemilik} = nama penerima, {usaha} = nama usaha. Tulisan di antara *bintang* menjadi tebal di WhatsApp.' },
      { type: 'textarea', name: 'waTemplate', label: 'Pesan saat memesan produk', required: true, rows: 3 },
      { type: 'textarea', name: 'waTemplateHabis', label: 'Pesan untuk produk yang habis', required: true, rows: 2 },
      { type: 'textarea', name: 'waGeneralMessage', label: 'Pesan umum (tombol WA melayang, menu, footer)', required: true, rows: 2 },
    ],
  },
  {
    kind: 'file',
    id: 'lokasi',
    label: 'Alamat & Jam Buka',
    icon: 'pin',
    group: 'Pengaturan',
    description: 'Alamat, titik peta, jam operasional, area antar.',
    path: 'src/data/settings.json',
    fields: [
      {
        type: 'group', name: 'address', label: 'Alamat', fields: [
          { type: 'text', name: 'street', label: 'Jalan / kelurahan', required: true },
          { type: 'text', name: 'city', label: 'Kota', required: true, half: true },
          { type: 'text', name: 'region', label: 'Provinsi', required: true, half: true },
          { type: 'text', name: 'postalCode', label: 'Kode pos', half: true },
        ],
      },
      {
        type: 'group', name: 'geo', label: 'Titik Google Maps', hint: 'Buka Google Maps → tekan lama lokasi peternakan → salin angka yang muncul (mis. -4.0244, 122.5148).', fields: [
          { type: 'number', name: 'lat', label: 'Latitude (angka pertama)', step: 0.000001, half: true },
          { type: 'number', name: 'lng', label: 'Longitude (angka kedua)', step: 0.000001, half: true },
        ],
      },
      { type: 'text', name: 'mapsLink', label: 'Link Google Maps (opsional)', hint: 'Link "Bagikan" dari Google Maps, untuk tombol Petunjuk Arah.' },
      { type: 'text', name: 'deliveryArea', label: 'Area pengantaran', half: true },
      { type: 'text', name: 'timezone', label: 'Zona waktu', half: true, hint: 'mis. WITA' },
      {
        type: 'objects', name: 'openingHours', label: 'Jam operasional',
        summary: (o) => `${(o.days ?? []).map((d: string) => DAY_LABELS[d as keyof typeof DAY_LABELS]).join(', ') || 'Pilih hari'} · ${o.opens ?? ''}–${o.closes ?? ''}`,
        fields: [
          { type: 'multiselect', name: 'days', label: 'Hari', options: DAYS.map((d) => ({ value: d, label: DAY_LABELS[d] })) },
          { type: 'time', name: 'opens', label: 'Buka', half: true, required: true, default: '08:00' },
          { type: 'time', name: 'closes', label: 'Tutup', half: true, required: true, default: '17:00' },
        ],
      },
    ],
  },
  {
    kind: 'file',
    id: 'tampilan',
    label: 'Warna & Font',
    icon: 'palette',
    group: 'Pengaturan',
    description: 'Warna tema, jenis huruf, sudut membulat.',
    path: 'src/data/theme.json',
    fields: [
      { type: 'note', label: 'Warna langsung terlihat di panel admin ini sebagai pratinjau. Pilih warna utama yang gelap agar tulisan putih di tombol tetap terbaca.' },
      {
        type: 'group', name: 'colors', label: 'Warna', fields: [
          { type: 'color', name: 'primary', label: 'Warna utama (tombol, aksen)', half: true, cssVar: '--c-primary' },
          { type: 'color', name: 'secondary', label: 'Warna kedua (gradasi)', half: true, cssVar: '--c-secondary' },
          { type: 'color', name: 'accent', label: 'Warna aksen (emas/kuning)', half: true, cssVar: '--c-accent' },
          { type: 'color', name: 'background', label: 'Latar halaman', half: true, cssVar: '--c-bg' },
          { type: 'color', name: 'surface', label: 'Latar kartu', half: true, cssVar: '--c-surface' },
          { type: 'color', name: 'text', label: 'Teks', half: true, cssVar: '--c-text' },
          { type: 'color', name: 'muted', label: 'Teks pudar', half: true, cssVar: '--c-muted' },
          { type: 'color', name: 'whatsapp', label: 'Tombol WA melayang', half: true, cssVar: '--c-whatsapp' },
        ],
      },
      { type: 'select', name: 'fontBody', label: 'Font isi', options: opts(FONT_BODY), half: true },
      { type: 'select', name: 'fontHeading', label: 'Font judul', options: opts(FONT_HEADING), half: true },
      {
        type: 'select', name: 'radius', label: 'Sudut membulat', half: true, options: [
          { value: 'none', label: 'Kotak (tanpa lengkung)' }, { value: 'sm', label: 'Sedikit' }, { value: 'md', label: 'Sedang' },
          { value: 'lg', label: 'Bulat (disarankan)' }, { value: 'xl', label: 'Sangat bulat' },
        ],
      },
    ],
  },
  {
    kind: 'file',
    id: 'susunan',
    label: 'Susunan Beranda',
    icon: 'list',
    group: 'Pengaturan',
    description: 'Tampilkan/sembunyikan dan urutkan bagian beranda.',
    path: 'src/data/sections.json',
    fields: [
      { type: 'note', label: 'Gunakan panah ▲▼ untuk mengubah urutan. Matikan "Tampilkan" untuk menyembunyikan bagian.' },
      {
        type: 'objects', name: 'sections', label: 'Bagian beranda', fixed: true,
        summary: (s) => `${SECTION_LABELS[s.id as keyof typeof SECTION_LABELS] ?? s.id}${s.enabled === false ? ' — (disembunyikan)' : ''}`,
        fields: [{ type: 'boolean', name: 'enabled', label: 'Tampilkan di beranda' }],
      },
    ],
  },
  {
    kind: 'file',
    id: 'seo',
    label: 'SEO Google',
    icon: 'search',
    group: 'Pengaturan',
    description: 'Judul & deskripsi di Google, gambar saat dibagikan.',
    path: 'src/data/seo.json',
    fields: [
      { type: 'text', name: 'homeTitle', label: 'Judul beranda di Google', required: true, hint: 'Ideal 50–60 karakter. Sertakan "ayam kampung Kendari".' },
      { type: 'textarea', name: 'homeDescription', label: 'Deskripsi beranda di Google', required: true, rows: 3, hint: 'Ideal 140–160 karakter.' },
      { type: 'text', name: 'catalogTitle', label: 'Judul katalog di Google', required: true },
      { type: 'textarea', name: 'catalogDescription', label: 'Deskripsi katalog di Google', required: true, rows: 2 },
      { type: 'text', name: 'titleSuffix', label: 'Akhiran judul halaman', required: true, hint: 'Ditambahkan di belakang judul produk.' },
      { type: 'list', name: 'keywords', label: 'Kata kunci', of: { type: 'text', label: 'Kata kunci' } },
      { type: 'image', name: 'ogImage', label: 'Gambar saat link dibagikan (WA/FB)', hint: 'Ukuran ideal 1200×630.' },
      { type: 'text', name: 'googleVerification', label: 'Kode verifikasi Google Search Console', hint: 'Isi hanya kodenya (bagian content="…").' },
      { type: 'text', name: 'cfAnalyticsToken', label: 'Token Cloudflare Web Analytics (opsional)' },
    ],
  },
];

/** Section yang belum ada di sections.json ditambahkan (nonaktif) agar daftar selalu lengkap. */
export function normalizeSections(data: any) {
  const list: { id: string; enabled: boolean }[] = Array.isArray(data.sections) ? data.sections : [];
  for (const id of SECTION_IDS) if (!list.some((s) => s.id === id)) list.push({ id, enabled: false });
  data.sections = list;
}
