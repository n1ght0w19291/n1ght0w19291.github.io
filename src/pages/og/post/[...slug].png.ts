import type { APIRoute } from 'astro';
import { renderOg } from '../../../utils/og/render';
import { postTemplate } from '../../../utils/og/templates';
import { getPublishedEntries } from '../../../lib/posts';

export async function getStaticPaths() {
  return (await getPublishedEntries()).map((entry) => ({
    params: { slug: entry.id.toLowerCase() },
    props: {
      title: entry.data.title,
      description: entry.data.description,
      category: entry.data.category,
      date: entry.data.pubDate.toISOString(),
      tags: entry.data.tags,
    },
  }));
}

export const GET: APIRoute = async ({ props }) => new Response(Uint8Array.from(await renderOg(postTemplate(props as Parameters<typeof postTemplate>[0]))), {
  headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
});
