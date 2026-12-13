/** Pembuat data terstruktur JSON-LD (schema.org) untuk SEO. */
import { settings, socialLinks, seo } from './site';
import { phoneE164 } from './whatsapp';

export const businessId = (site: URL) => new URL('/#business', site).href;

const AVAILABILITY: Record<string, string> = {
  Tersedia: 'https://schema.org/InStock',
  'Stok Terbatas': 'https://schema.org/LimitedAvailability',
  Habis: 'https://schema.org/OutOfStock',
};

export function localBusinessSchema(site: URL, opts: { logo?: string; image?: string; priceRange?: string }) {
  const { address, geo } = settings;
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': businessId(site),
    name: settings.businessName,
    alternateName: [settings.shortName, 'Radhwa Family Farm'].filter(Boolean),
    description: seo.homeDescription,
    slogan: settings.tagline || undefined,
    url: new URL('/', site).href,
    telephone: phoneE164(),
    logo: opts.logo,
    image: opts.image ? [opts.image] : undefined,
    priceRange: opts.priceRange || undefined,
    currenciesAccepted: 'IDR',
    paymentAccepted: 'Cash, Bank Transfer',
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      addressLocality: address.city,
      addressRegion: address.region,
      postalCode: address.postalCode || undefined,
      addressCountry: address.country,
    },
    geo:
      geo.lat !== undefined && geo.lng !== undefined
        ? { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lng }
        : undefined,
    hasMap: settings.mapsLink || undefined,
    openingHoursSpecification: settings.openingHours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
    areaServed: [
      { '@type': 'City', name: 'Kendari' },
      { '@type': 'AdministrativeArea', name: 'Sulawesi Tenggara' },
    ],
    sameAs: socialLinks.length ? socialLinks.map((s) => s.url) : undefined,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: phoneE164(),
      contactType: 'sales',
      availableLanguage: ['id'],
    },
  };
}

export function websiteSchema(site: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': new URL('/#website', site).href,
    url: new URL('/', site).href,
    name: settings.businessName,
    inLanguage: 'id-ID',
    publisher: { '@id': businessId(site) },
  };
}

interface ProductInput {
  name: string;
  description: string;
  url: string;
  images: string[];
  category: string;
  price?: number;
  status: string;
  sku: string;
}

export function productSchema(site: URL, p: ProductInput) {
  // Batas berlaku harga: akhir tahun depan (diperbarui otomatis setiap build).
  const validUntil = `${new Date().getFullYear() + 1}-12-31`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: p.images,
    sku: p.sku,
    category: p.category,
    url: p.url,
    brand: { '@type': 'Brand', name: settings.businessName },
    offers: p.price
      ? {
          '@type': 'Offer',
          url: p.url,
          priceCurrency: 'IDR',
          price: p.price,
          priceValidUntil: validUntil,
          availability: AVAILABILITY[p.status] ?? AVAILABILITY.Tersedia,
          itemCondition: 'https://schema.org/NewCondition',
          seller: { '@id': businessId(site) },
          areaServed: { '@type': 'City', name: 'Kendari' },
        }
      : undefined,
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

export function itemListSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: it.url })),
  };
}

/** JSON aman untuk disisipkan di <script type="application/ld+json"> */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
