import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Field kosong dari CMS bisa berupa "", null, atau tidak ada sama sekali. */
const optionalText = z.string().nullish().transform((v) => (v ?? '').trim());
const optionalNumber = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().nonnegative().optional(),
);
const order = z.coerce.number().default(99);
const visible = z.boolean().nullish().transform((v) => v !== false);

export const KATEGORI = ['Ayam Hidup', 'Ayam Potong', 'Olahan', 'Lainnya'] as const;
export const STATUS = ['Tersedia', 'Stok Terbatas', 'Habis'] as const;

const produk = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/produk' }),
  schema: z.object({
    nama: z.string().min(1, 'Nama produk wajib diisi'),
    slug: optionalText,
    kategori: z.enum(KATEGORI),
    harga: optionalNumber,
    satuan: z.string().default('ekor'),
    labelHarga: optionalText,
    ringkasan: optionalText,
    foto: optionalText,
    galeri: z.array(z.string()).nullish().transform((v) => (v ?? []).filter(Boolean)),
    status: z.enum(STATUS).default('Tersedia'),
    unggulan: z.boolean().default(false),
    urutan: order,
    pesanWa: optionalText,
    seoTitle: optionalText,
    seoDescription: optionalText,
  }),
});

const testimoni = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/testimoni' }),
  schema: z.object({
    nama: z.string(),
    lokasi: optionalText,
    rating: z.coerce.number().min(1).max(5).default(5),
    pesan: z.string(),
    foto: optionalText,
    urutan: order,
    tampil: visible,
  }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/faq' }),
  schema: z.object({
    pertanyaan: z.string(),
    jawaban: z.string(),
    urutan: order,
    tampil: visible,
  }),
});

const galeri = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/galeri' }),
  schema: z.object({
    judul: optionalText,
    foto: z.string(),
    alt: optionalText,
    urutan: order,
  }),
});

export const IKON = ['ayam', 'daun', 'truk', 'pisau', 'perisai', 'rumah', 'telur', 'hati', 'jam', 'bintang'] as const;

const keunggulan = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/keunggulan' }),
  schema: z.object({
    judul: z.string(),
    deskripsi: optionalText,
    ikon: z.enum(IKON).default('bintang'),
    urutan: order,
  }),
});

export const collections = { produk, testimoni, faq, galeri, keunggulan };
