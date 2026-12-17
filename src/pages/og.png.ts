import type { APIRoute } from 'astro';
import { renderOg } from '../utils/og/render';
import { siteTemplate } from '../utils/og/templates';

export const GET: APIRoute = async () => new Response(Uint8Array.from(await renderOg(siteTemplate())), {
  headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
});
