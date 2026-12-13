import type { APIRoute, GetStaticPaths } from 'astro';
import { brandIconPng } from '../lib/brand-icon';

export const getStaticPaths = (() => [32, 48, 180, 192, 512].map((size) => ({ params: { size: String(size) } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const png = await brandIconPng(Number(params.size));
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
