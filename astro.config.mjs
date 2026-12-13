// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync } from 'node:fs';

/**
 * Alamat website diambil (berurutan) dari:
 *  1. variabel lingkungan SITE_URL (mis. di Cloudflare Pages), atau
 *  2. field "Alamat Website" di src/data/settings.json (bisa diubah dari admin).
 * Ganti domain cukup di salah satu tempat tersebut.
 */
const settings = JSON.parse(readFileSync(new URL('./src/data/settings.json', import.meta.url), 'utf-8'));
const site = (process.env.SITE_URL || settings.siteUrl || 'https://radhwa-farm.muhammaddanil790.workers.dev').replace(/\/+$/, '');

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin') && !page.includes('/404'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
