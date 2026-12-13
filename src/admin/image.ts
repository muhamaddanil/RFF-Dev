/** Kompres foto di browser sebelum diunggah: maks. 1920 px, format WebP (± 100–400 KB). */
const MAX = 1920;

export function slugify(s: string, max = 60) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '');
}

export async function compressImage(file: File): Promise<{ base64: string; dataUrl: string; path: string }> {
  if (!file.type.startsWith('image/')) throw new Error('File harus berupa gambar (JPG, PNG, WebP).');
  if (file.size > 25 * 1024 * 1024) throw new Error('Foto terlalu besar (maks. 25 MB).');
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('Format foto tidak didukung browser ini. Coba JPG atau PNG.');
  });
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const hgt = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = hgt;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, hgt);
  let type = 'image/webp';
  let dataUrl = canvas.toDataURL(type, 0.82);
  if (!dataUrl.startsWith('data:image/webp')) {
    type = 'image/jpeg';
    dataUrl = canvas.toDataURL(type, 0.85);
  }
  const ext = type === 'image/webp' ? 'webp' : 'jpg';
  const base = slugify(file.name.replace(/\.[^.]+$/, ''), 40) || 'foto';
  const stamp = Date.now().toString(36);
  return { base64: dataUrl.split(',')[1], dataUrl, path: `/src/assets/uploads/${base}-${stamp}.${ext}` };
}
