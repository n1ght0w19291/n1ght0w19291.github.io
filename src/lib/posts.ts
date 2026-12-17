/**
 * Post data for components. Components call these instead of `getCollection` directly.
 * Results are cached for the duration of a build.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE_SERIES } from '../config/site';
import {
  categoryHref,
  countBy,
  countByYear,
  pickSeries,
  prevNext,
  parentPost as findParentPost,
  relatedPosts,
  siblingPosts,
  sortPosts,
  tagHref,
  toPost,
  type Count,
  type Post as CorePost,
  type Series,
} from './posts-core';

export type Post = CorePost<CollectionEntry<'blog'>>;
export type { Count, Series };
export { categoryHref, tagHref };

let cache: Promise<Post[]> | undefined;

/** Collection entries to publish: drafts (`isDraft: true`) show in `astro dev` only. */
export function getPublishedEntries(): Promise<CollectionEntry<'blog'>[]> {
  return getCollection('blog', ({ data }) => import.meta.env.DEV || !data.isDraft);
}

/** Published posts, newest first. */
export function getSortedPosts(): Promise<Post[]> {
  cache ??= getPublishedEntries().then((entries) => sortPosts(entries.map(toPost)));
  return cache;
}

/** Published top-level posts, newest first. */
export async function getTopLevelPosts(): Promise<Post[]> {
  return (await getSortedPosts()).filter((post) => !post.entry.data.parentPost);
}

export async function getCategoryCounts(): Promise<Count[]> {
  return countBy(await getTopLevelPosts(), 'category', categoryHref);
}

export async function getTagCounts(): Promise<Count[]> {
  return countBy(await getSortedPosts(), 'tags', tagHref);
}

export async function getYearCounts(): Promise<{ year: number; count: number }[]> {
  return countByYear(await getTopLevelPosts());
}

export async function getSeriesOf(post: Post): Promise<Series<Post> | undefined> {
  return pickSeries(post, await getTopLevelPosts(), SITE_SERIES);
}

export async function getPrevNext(slug: string): Promise<{ prev?: Post; next?: Post }> {
  return prevNext(await getTopLevelPosts(), slug);
}

export async function getRelatedPosts(slug: string, limit = 3): Promise<Post[]> {
  const all = await getSortedPosts();
  const current = all.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
  if (!current) return [];
  const parentId = current.entry.data.parentPost?.toLowerCase();
  const candidates = parentId
    ? all.filter((post) => post.entry.data.parentPost?.toLowerCase() === parentId)
    : all.filter((post) => !post.entry.data.parentPost);
  return relatedPosts(current, candidates, limit);
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  return (await getSortedPosts()).find((p) => p.slug.toLowerCase() === slug.toLowerCase());
}

/** Published children of a parent, oldest first with id as the tie-breaker. */
export async function getChildrenPosts(parentId: string): Promise<Post[]> {
  return (await getSortedPosts())
    .filter((post) => post.entry.data.parentPost?.toLowerCase() === parentId.toLowerCase())
    .sort((a, b) => a.pubDate.valueOf() - b.pubDate.valueOf() || a.url.localeCompare(b.url));
}

/** Parent post for a child post, resolved from published entries only. */
export async function getParentPost(slug: string): Promise<Post | undefined> {
  const all = await getSortedPosts();
  const current = all.find((post) => post.slug === slug);
  return current ? findParentPost(current, all) : undefined;
}

/** Previous and next published children of the same parent. */
export async function getSiblingPosts(slug: string): Promise<{ previous?: Post; next?: Post }> {
  const all = await getSortedPosts();
  const current = all.find((post) => post.slug === slug);
  return current ? siblingPosts(current, all) : {};
}
