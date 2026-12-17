/**
 * T1: theme options live in src/config/theme.ts (re-exported by src/config/index.ts),
 * and the code reads them instead of hard-coding the values.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEME } from '../../config/theme';
import * as configIndex from '../../config';
import { NAV_ITEMS } from '../../components/layout/nav';
import { getReadingTime } from '../utils/readingTime';

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), 'utf8');

describe('THEME defaults keep the current behaviour', () => {
  it('is re-exported from src/config/index.ts', () => {
    expect((configIndex as Record<string, unknown>).THEME).toBe(THEME);
  });

  it('markdown table of contents', () => {
    expect(THEME.markdown.toc).toEqual({ heading: 'Table of Contents', maxDepth: 3 });
  });

  it('code block themes (light, dark)', () => {
    expect(THEME.code.themes).toEqual(['github-light', 'github-dark-default']);
  });

  it('sitemap', () => {
    expect(THEME.sitemap).toEqual({ changefreq: 'weekly', priority: 0.7, entryLimit: 10000 });
  });

  it('redirects', () => {
    expect(THEME.redirects).toEqual({ '/1/': '/' });
  });

  it('swup page transitions', () => {
    expect(THEME.swup.cache).toBe(true);
    expect(THEME.swup.preload).toBe(true);
    expect(THEME.swup.containers).toEqual(['#swup-header', '#swup-shell']);
  });

  it('post list numbers', () => {
    expect(THEME.posts).toEqual({ relatedCount: 3, randomCount: 3, searchRecentCount: 5, readingWpm: 250 });
  });

  it('navigation order and targets', () => {
    expect(THEME.nav.map((i) => [i.key, i.href])).toEqual([
      ['home', '/'],
      ['posts', '/archive/'],
      ['category', '/archive/category/'],
      ['tags', '/archive/tag/'],
      ['projects', '/projects/'],
      ['about', '/about/'],
    ]);
  });
});

describe('code reads THEME', () => {
  it('NAV_ITEMS follows THEME.nav and keeps UI labels', () => {
    expect(NAV_ITEMS.map((i) => i.href)).toEqual(THEME.nav.map((i) => i.href));
    expect(NAV_ITEMS.map((i) => i.key)).toEqual(THEME.nav.map((i) => i.key));
    for (const item of NAV_ITEMS) expect(item.label.length).toBeGreaterThan(0);
    expect(read('src/components/layout/nav.ts')).not.toMatch(/href:\s*'\/archive\/'/);
  });

  it('reading time uses the configured words per minute, overridable per call', () => {
    expect(getReadingTime(250)).toBe(1);
    expect(getReadingTime(251)).toBe(2);
    expect(getReadingTime(500, 100)).toBe(5);
    expect(getReadingTime(0, 100)).toBe(1);
    expect(read('src/lib/utils/readingTime.ts')).not.toMatch(/\/\s*250\b/);
  });

  it('astro.config.mjs takes its options from THEME', () => {
    const cfg = read('astro.config.mjs');
    expect(cfg).toMatch(/from\s+['"]\.\/src\/config\/theme['"]/);
    for (const literal of ["'Table of Contents'", "'github-dark-default'", "'github-light'", "changefreq: 'weekly'", "'/1/'", "'#swup-shell'"]) {
      expect(cfg, literal).not.toContain(literal);
    }
  });

  it('related, random and search-recent counts are not hard-coded', () => {
    expect(read('src/layouts/Post.astro')).not.toMatch(/getRelatedPosts\([^)]*,\s*\d+\s*\)/);
    expect(read('src/layouts/Post.astro')).toContain('THEME.posts.relatedCount');
    const random = read('src/components/rail/RandomPosts.astro');
    expect(random).not.toMatch(/count\s*=\s*3\b/);
    expect(random).not.toMatch(/\|\|\s*3\b/);
    expect(random).toContain('THEME.posts.randomCount');
    expect(read('src/components/Search.tsx')).not.toMatch(/RECENT\s*=\s*5/);
    expect(read('src/components/layout/SearchButton.astro')).toContain('THEME.posts.searchRecentCount');
  });
});
