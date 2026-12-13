import type { ImageMetadata } from 'astro';

/**
 * Semua gambar yang diunggah lewat admin disimpan di src/assets/uploads/
 * agar bisa dioptimasi otomatis oleh astro:assets (WebP/AVIF, ukuran responsif).
 * Di file konten, gambar ditulis sebagai path: "/src/assets/uploads/nama-file.jpg".
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

const byPath = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  byPath.set(path, mod.default);
  byPath.set(path.toLowerCase(), mod.default);
}

/** Cari metadata gambar dari path di konten. Mengembalikan undefined bila tidak ditemukan. */
export function resolveImage(path?: string | null): ImageMetadata | undefined {
  if (!path) return undefined;
  let p = path.trim().split('?')[0];
  if (/^https?:\/\//.test(p)) return undefined;
  if (!p.startsWith('/')) p = '/' + p;
  // dukung juga path lama "/uploads/x.jpg" atau "/public/uploads/x.jpg"
  p = p.replace(/^\/(public\/)?uploads\//, '/src/assets/uploads/');
  return byPath.get(p) ?? byPath.get(p.toLowerCase());
}
