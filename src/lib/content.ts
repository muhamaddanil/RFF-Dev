import { getCollection, type CollectionEntry } from 'astro:content';
import { KATEGORI } from '../content.config';

export type Produk = CollectionEntry<'produk'>;

const byOrder = <T extends { data: { urutan: number } }>(a: T, b: T) => a.data.urutan - b.data.urutan;

/** URL slug produk: field "slug" jika diisi, jika tidak memakai nama file. */
export const productSlug = (p: Produk) => slugify(p.data.slug || p.id);
export const productUrl = (p: Produk) => `/produk/${productSlug(p)}/`;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getProducts() {
  const items = await getCollection('produk');
  return items.sort((a, b) => byOrder(a, b) || a.data.nama.localeCompare(b.data.nama, 'id'));
}

export async function getFeaturedProducts() {
  const all = await getProducts();
  const featured = all.filter((p) => p.data.unggulan);
  return featured.length ? featured : all.slice(0, 6);
}

/** Kategori yang benar-benar punya produk, sesuai urutan baku. */
export function usedCategories(products: Produk[]) {
  return KATEGORI.filter((k) => products.some((p) => p.data.kategori === k));
}

export const getTestimonials = async () => (await getCollection('testimoni', (t) => t.data.tampil)).sort(byOrder);
export const getFaqs = async () => (await getCollection('faq', (f) => f.data.tampil)).sort(byOrder);
export const getGallery = async () => (await getCollection('galeri')).sort(byOrder);
export const getFeatures = async () => (await getCollection('keunggulan')).sort(byOrder);
