import { settings } from './site';
import { rupiah } from './format';

/** "0811-4000-2003" / "+62 811..." / "62811..." → "6281140002003" */
export function normalizeWaNumber(input: string): string {
  let n = (input || '').replace(/\D/g, '');
  if (n.startsWith('0')) n = '62' + n.slice(1);
  else if (n.startsWith('8')) n = '62' + n;
  return n;
}

/** "081140002003" → "0811-4000-2003" (untuk ditampilkan) */
export function displayPhone(input: string): string {
  let n = (input || '').replace(/\D/g, '');
  if (n.startsWith('62')) n = '0' + n.slice(2);
  return n.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
}

/** Nomor format internasional untuk schema: "+6281140002003" */
export const phoneE164 = () => '+' + normalizeWaNumber(settings.whatsapp);

/** Ganti {produk}, {harga}, {satuan}, {pemilik}, {usaha} pada template pesan. */
export function fillTemplate(template: string, vars: Record<string, string | undefined>): string {
  return template
    .replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '')
    .replace(/\(\s*\)/g, '') // buang "()" jika harga kosong
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const baseVars = () => ({ pemilik: settings.ownerName || 'Admin', usaha: settings.businessName });

export function waLink(message?: string, number = settings.whatsapp): string {
  const base = `https://wa.me/${normalizeWaNumber(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function generalWaLink(): string {
  return waLink(fillTemplate(settings.waGeneralMessage, baseVars()));
}

interface ProdukForWa {
  nama: string;
  harga?: number;
  satuan?: string;
  status: string;
  pesanWa?: string;
}

/** Link WA untuk satu produk; status "Habis" memakai template "tanya ketersediaan". */
export function productWa(p: ProdukForWa) {
  const habis = p.status === 'Habis';
  const vars = { ...baseVars(), produk: p.nama, harga: p.harga ? rupiah(p.harga) : '', satuan: p.satuan };
  const template = !habis && p.pesanWa ? p.pesanWa : habis ? settings.waTemplateHabis : settings.waTemplate;
  return {
    href: waLink(fillTemplate(template, vars)),
    label: habis ? 'Tanya Ketersediaan' : 'Pesan via WhatsApp',
    habis,
  };
}
