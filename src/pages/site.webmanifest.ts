import type { APIRoute } from 'astro';
import { settings, theme } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: settings.businessName,
      short_name: settings.shortName,
      description: settings.tagline,
      lang: 'id',
      start_url: '/',
      display: 'standalone',
      background_color: theme.colors.background,
      theme_color: theme.colors.primary,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
