import type { APIRoute } from 'astro';
import { brandIconPng } from '../lib/brand-icon';

/** Browser lama & crawler sering meminta /favicon.ico — kita sajikan PNG 48px (didukung semua browser modern). */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await brandIconPng(48)), { headers: { 'Content-Type': 'image/png' } });
