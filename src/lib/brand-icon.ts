/** Membuat ikon/favicon PNG saat build: dari favicon yang diunggah, atau lencana "RFF" berwarna tema. */
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { settings, theme } from './site';

export async function brandIconPng(size: number): Promise<Buffer> {
  const custom = settings.favicon || settings.logo;
  if (custom && !/^https?:/.test(custom)) {
    const file = join(process.cwd(), custom.replace(/^\/+/, ''));
    if (existsSync(file)) {
      return sharp(file)
        .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    }
  }
  const { primary, secondary, accent } = theme.colors;
  const label = (settings.shortName || 'RFF').slice(0, 4).replace(/[<&>]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${primary}"/><stop offset="1" stop-color="${secondary}"/></linearGradient></defs>
    <rect width="512" height="512" rx="112" fill="url(#g)"/>
    <circle cx="400" cy="112" r="38" fill="${accent}"/>
    <text x="256" y="318" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${label.length > 3 ? 150 : 190}" fill="#ffffff" text-anchor="middle">${label}</text>
  </svg>`;
  return sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
}
