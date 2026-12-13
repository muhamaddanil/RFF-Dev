/** Daftar pilihan yang dipakai bersama oleh website (validasi) dan panel admin (form). */
export const KATEGORI = ['Ayam Hidup', 'Ayam Potong', 'Olahan', 'Lainnya'] as const;
export const STATUS = ['Tersedia', 'Stok Terbatas', 'Habis'] as const;
export const SATUAN = ['ekor', 'botol', 'butir', 'rak', 'kg', 'paket', 'porsi'] as const;
export const IKON = ['ayam', 'daun', 'truk', 'pisau', 'perisai', 'rumah', 'telur', 'hati', 'jam', 'bintang', 'chat', 'pin', 'phone'] as const;
export const SECTION_IDS = ['hero', 'keunggulan', 'produk', 'tentang', 'cara-pesan', 'testimoni', 'galeri', 'faq', 'lokasi'] as const;
export const SECTION_LABELS: Record<(typeof SECTION_IDS)[number], string> = {
  hero: 'Bagian Atas (Hero)',
  keunggulan: 'Keunggulan',
  produk: 'Produk Unggulan',
  tentang: 'Tentang RFF',
  'cara-pesan': 'Cara Pesan',
  testimoni: 'Testimoni',
  galeri: 'Galeri',
  faq: 'FAQ',
  lokasi: 'Lokasi & Jam Buka',
};
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const DAY_LABELS: Record<(typeof DAYS)[number], string> = {
  Monday: 'Senin', Tuesday: 'Selasa', Wednesday: 'Rabu', Thursday: 'Kamis', Friday: 'Jumat', Saturday: 'Sabtu', Sunday: 'Minggu',
};
export const FONT_BODY = ['Plus Jakarta Sans', 'Poppins', 'Inter'] as const;
export const FONT_HEADING = ['Playfair Display', 'Plus Jakarta Sans', 'Poppins', 'Inter'] as const;
export const RADIUS = { none: '0px', sm: '0.375rem', md: '0.75rem', lg: '1.25rem', xl: '1.75rem' } as const;
