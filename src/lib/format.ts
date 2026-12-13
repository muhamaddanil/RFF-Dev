/** Format angka ke Rupiah tanpa spasi: 120000 → "Rp120.000" */
export function rupiah(value?: number): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '';
  return 'Rp' + Math.round(value).toLocaleString('id-ID');
}

/** Teks harga untuk ditampilkan: "mulai dari Rp100.000 / ekor" atau "Tanya harga" */
export function priceLabel(harga?: number, satuan?: string, label?: string, askPrice = 'Tanya harga') {
  if (!harga) return { price: askPrice, prefix: '', unit: satuan ? `per ${satuan}` : '' };
  return { price: rupiah(harga), prefix: label ?? '', unit: satuan ? `/ ${satuan}` : '' };
}

const HARI: Record<string, string> = {
  Monday: 'Senin', Tuesday: 'Selasa', Wednesday: 'Rabu', Thursday: 'Kamis',
  Friday: 'Jumat', Saturday: 'Sabtu', Sunday: 'Minggu',
};
const ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** ["Monday",...,"Saturday"] → "Senin – Sabtu"; hari tidak berurutan → "Senin, Rabu" */
export function formatDays(days: readonly string[]): string {
  const sorted = [...days].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  if (sorted.length === 0) return '';
  if (sorted.length === 7) return 'Setiap hari';
  const idx = sorted.map((d) => ORDER.indexOf(d));
  const consecutive = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (consecutive && sorted.length > 2) return `${HARI[sorted[0]]} – ${HARI[sorted.at(-1)!]}`;
  return sorted.map((d) => HARI[d]).join(', ');
}

/** Ubah teks multi-paragraf (dipisah baris kosong) menjadi array paragraf. */
export const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
