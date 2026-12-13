/**
 * Font di-self-host dari paket Fontsource (subset latin saja agar ringan).
 * Hanya font yang dipilih di admin (Tema & Tampilan) yang dimuat ke halaman.
 */
import jakarta from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import playfair from '@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2?url';
import poppins400 from '@fontsource/poppins/files/poppins-latin-400-normal.woff2?url';
import poppins500 from '@fontsource/poppins/files/poppins-latin-500-normal.woff2?url';
import poppins600 from '@fontsource/poppins/files/poppins-latin-600-normal.woff2?url';
import poppins700 from '@fontsource/poppins/files/poppins-latin-700-normal.woff2?url';

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

interface FontDef {
  family: string;
  fallback: string;
  faces: { url: string; weight: string; variable?: boolean }[];
}

const SANS_FALLBACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

export const FONTS: Record<string, FontDef> = {
  'Plus Jakarta Sans': {
    family: 'Plus Jakarta Sans Variable',
    fallback: SANS_FALLBACK,
    faces: [{ url: jakarta, weight: '200 800', variable: true }],
  },
  Inter: {
    family: 'Inter Variable',
    fallback: SANS_FALLBACK,
    faces: [{ url: inter, weight: '100 900', variable: true }],
  },
  'Playfair Display': {
    family: 'Playfair Display Variable',
    fallback: 'Georgia, "Times New Roman", serif',
    faces: [{ url: playfair, weight: '400 900', variable: true }],
  },
  Poppins: {
    family: 'Poppins',
    fallback: SANS_FALLBACK,
    faces: [
      { url: poppins400, weight: '400' },
      { url: poppins500, weight: '500' },
      { url: poppins600, weight: '600' },
      { url: poppins700, weight: '700' },
    ],
  },
};

export function fontSetup(body: string, heading: string) {
  const b = FONTS[body] ?? FONTS['Plus Jakarta Sans'];
  const h = FONTS[heading] ?? FONTS['Playfair Display'];
  const unique = [...new Set([b, h])];
  const css = unique
    .flatMap((f) =>
      f.faces.map(
        (face) =>
          `@font-face{font-family:'${f.family}';font-style:normal;font-display:swap;font-weight:${face.weight};` +
          `src:url(${face.url}) format('${face.variable ? 'woff2-variations' : 'woff2'}');unicode-range:${LATIN}}`,
      ),
    )
    .join('');
  // Preload maksimal 2 file: file utama font isi & font judul.
  const preload = [...new Set([pickPreload(b), pickPreload(h)])];
  return {
    css,
    preload,
    bodyStack: `'${b.family}', ${b.fallback}`,
    headingStack: `'${h.family}', ${h.fallback}`,
  };
}

function pickPreload(f: FontDef) {
  return (f.faces.find((x) => x.weight === '400') ?? f.faces[0]).url;
}
