import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, type Loader } from 'astro/loaders';
import { LANGUAGES } from './config/ui';
import { unpublishedIds } from './lib/drafts';

const languageKeys = Object.keys(LANGUAGES) as [keyof typeof LANGUAGES, ...(keyof typeof LANGUAGES)[]];

/**
 * Drops unpublished entries from the store outside `astro dev`: drafts (`isDraft: true`) and
 * every post under a draft parent (`parentPost`, at any depth), drafts or not. Filtering later
 * with getCollection is not enough: Astro bundles the images and MDX modules of every stored
 * entry, so a draft's pictures would still ship to `_astro/` under hashed names.
 */
const withoutDrafts = (loader: Loader): Loader => ({
  ...loader,
  async load(context) {
    await loader.load(context);
    if (import.meta.env.DEV) return;
    for (const id of unpublishedIds([...context.store.values()])) context.store.delete(id);
  },
});

const blog = defineCollection({
  loader: withoutDrafts(glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })),
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Transform string to Date object
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default(['unsorted']),
    isDraft: z.boolean().default(false),
    category: z.string().default('unsorted'),
    lang: z.enum(languageKeys).optional(),
    parentPost: z.string().optional(),
    references: z.array(z.object({ title: z.string().optional(), url: z.string() })).optional(),
    furtherReading: z.array(z.object({ title: z.string().optional(), url: z.string() })).optional(),
  }),
});

const projects = defineCollection({
  loader: withoutDrafts(glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' })),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    cover: image(),
    /** Project period as shown on the About page, e.g. '2024.07 ~ 2025.09'. */
    period: z.string().optional(),
    tags: z.array(z.string()).default([]),
    isDraft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
