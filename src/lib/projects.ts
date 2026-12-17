import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Projects available in this environment, newest first. Drafts are dev-only. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.isDraft);
  return projects.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
