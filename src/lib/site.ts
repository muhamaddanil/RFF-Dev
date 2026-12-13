/**
 * Membaca & memvalidasi file pengaturan di src/data/*.json.
 * Jika ada isian yang salah format, build akan gagal dengan pesan yang jelas
 * (website lama tetap tayang di Cloudflare Pages sampai build berikutnya berhasil).
 */
import { z } from 'astro/zod';
import settingsRaw from '../data/settings.json';
import themeRaw from '../data/theme.json';
import seoRaw from '../data/seo.json';
import sectionsRaw from '../data/sections.json';
import homeRaw from '../data/home.json';

const text = z.string().nullish().transform((v) => (v ?? '').trim());
const hex = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Warna harus format HEX, mis. #6B21A8');
const num = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().optional(),
);

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

const settingsSchema = z.object({
  siteUrl: z.url(),
  businessName: z.string(),
  shortName: z.string().default('RFF'),
  tagline: text,
  logo: text,
  favicon: text,
  ownerName: text,
  whatsapp: z.string().min(8, 'Nomor WhatsApp wajib diisi'),
  waTemplate: z.string(),
  waTemplateHabis: z.string(),
  waGeneralMessage: z.string(),
  address: z.object({
    street: z.string(),
    city: z.string(),
    region: z.string(),
    postalCode: text,
    country: z.string().default('ID'),
  }),
  geo: z.object({ lat: num, lng: num }),
  mapsLink: text,
  openingHours: z
    .array(
      z.object({
        days: z.array(z.enum(DAYS)),
        opens: z.string().regex(/^\d{2}:\d{2}$/, 'Format jam HH:MM, mis. 07:00'),
        closes: z.string().regex(/^\d{2}:\d{2}$/, 'Format jam HH:MM, mis. 18:00'),
      }),
    )
    .default([]),
  deliveryArea: text,
  social: z.object({ instagram: text, facebook: text, tiktok: text }),
});

export const FONT_BODY = ['Plus Jakarta Sans', 'Poppins', 'Inter'] as const;
export const FONT_HEADING = ['Playfair Display', 'Plus Jakarta Sans', 'Poppins', 'Inter'] as const;
export const RADIUS = { none: '0px', sm: '0.375rem', md: '0.75rem', lg: '1.25rem', xl: '1.75rem' } as const;

const themeSchema = z.object({
  colors: z.object({
    primary: hex,
    secondary: hex,
    accent: hex,
    background: hex,
    surface: hex.default('#FFFFFF'),
    text: hex,
    muted: hex.default('#6B6478'),
    whatsapp: hex.default('#25D366'),
  }),
  fontBody: z.enum(FONT_BODY).default('Plus Jakarta Sans'),
  fontHeading: z.enum(FONT_HEADING).default('Playfair Display'),
  radius: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('lg'),
});

const seoSchema = z.object({
  titleSuffix: z.string(),
  homeTitle: z.string(),
  homeDescription: z.string(),
  catalogTitle: z.string(),
  catalogDescription: z.string(),
  keywords: z.array(z.string()).default([]),
  ogImage: text,
  googleVerification: text,
  cfAnalyticsToken: text,
});

export const SECTION_IDS = ['hero', 'keunggulan', 'produk', 'tentang', 'cara-pesan', 'testimoni', 'galeri', 'faq', 'lokasi'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

const sectionsSchema = z.object({
  sections: z.array(z.object({ id: z.enum(SECTION_IDS), enabled: z.boolean().default(true) })),
});

const heading = z.object({ title: z.string(), subtitle: text });
const homeSchema = z.object({
  hero: z.object({
    badge: text,
    title: z.string(),
    subtitle: text,
    image: text,
    imageAlt: text,
    ctaPrimary: z.string().default('Lihat Produk'),
    ctaWhatsapp: z.string().default('Pesan via WhatsApp'),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  }),
  keunggulan: heading,
  produk: heading,
  tentang: z.object({
    title: z.string(),
    body: z.string(),
    image: text,
    imageAlt: text,
    points: z.array(z.string()).default([]),
  }),
  caraPesan: heading.extend({ steps: z.array(z.object({ title: z.string(), text: z.string() })) }),
  testimoni: heading,
  galeri: heading,
  faq: heading,
  lokasi: heading,
});

function parse<T extends z.ZodType>(name: string, schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Isian di src/data/${name} tidak valid:\n${issues}`);
  }
  return result.data;
}

export const settings = parse('settings.json', settingsSchema, settingsRaw);
export const theme = parse('theme.json', themeSchema, themeRaw);
export const seo = parse('seo.json', seoSchema, seoRaw);
export const home = parse('home.json', homeSchema, homeRaw);

/** Urutan & status aktif section beranda; section yang tidak tercantum ditambahkan (nonaktif) agar aman. */
const sectionsData = parse('sections.json', sectionsSchema, sectionsRaw).sections;
const seen = new Set<SectionId>();
export const sections = sectionsData.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
export const isSectionEnabled = (id: SectionId) => sections.some((s) => s.id === id && s.enabled);

export const fullAddress = [settings.address.street, settings.address.city, settings.address.region, settings.address.postalCode]
  .filter(Boolean)
  .join(', ');

export const socialLinks = (
  [
    ['Instagram', settings.social.instagram],
    ['Facebook', settings.social.facebook],
    ['TikTok', settings.social.tiktok],
  ] as const
)
  .filter(([, url]) => /^https?:\/\//.test(url))
  .map(([name, url]) => ({ name, url }));
