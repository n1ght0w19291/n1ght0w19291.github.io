import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { renderOg } from '../../../utils/og/render';
import { projectTemplate } from '../../../utils/og/templates';

export async function getStaticPaths() {
  const projects = await getCollection('projects', ({ data }) => !data.isDraft);
  return projects.map((project) => ({
    params: { slug: project.id.split('/')[0] },
    props: {
      title: project.data.title,
      description: project.data.description,
      date: project.data.pubDate.toISOString(),
      tags: project.data.tags,
    },
  }));
}

export const GET: APIRoute = async ({ props }) => new Response(Uint8Array.from(await renderOg(projectTemplate(props as Parameters<typeof projectTemplate>[0]))), {
  headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' },
});
