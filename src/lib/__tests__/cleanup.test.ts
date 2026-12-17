/**
 * T2: shared helpers, dead code removal and bug fixes.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as core from '../posts-core';
import { toPost, type PostSource } from '../posts-core';

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), 'utf8');

function entry(slug: string, iso: string, extra: Partial<PostSource['data']> = {}): PostSource {
  return {
    id: slug,
    body: 'Some fabricated body text',
    data: {
      title: `Title ${slug}`,
      description: `${slug} desc`,
      pubDate: new Date(iso),
      tags: ['Alpha', 'Beta'],
      category: 'Guides',
      heroImage: '/covers/x.svg',
      ...extra,
    },
  };
}

describe('archivePaths', () => {
  const archivePaths = (core as Record<string, any>).archivePaths;

  it('is exported', () => {
    expect(typeof archivePaths).toBe('function');
  });

  it('maps counts to static paths with path-safe params and the original name as prop', () => {
    const counts = [
      { name: 'Design Tokens', count: 2, href: '' },
      { name: '心得', count: 1, href: '' },
    ];
    expect(archivePaths(counts, 'tag')).toEqual([
      { params: { tag: 'Design-Tokens' }, props: { name: 'Design Tokens' } },
      { params: { tag: '心得' }, props: { name: '心得' } },
    ]);
    expect(archivePaths(counts.slice(0, 1), 'category')).toEqual([
      { params: { category: 'Design-Tokens' }, props: { name: 'Design Tokens' } },
    ]);
    expect(archivePaths([], 'tag')).toEqual([]);
  });

  it('is used by both archive pages', () => {
    expect(read('src/pages/archive/tag/[tag].astro')).toContain('archivePaths(');
    expect(read('src/pages/archive/category/[category].astro')).toContain('archivePaths(');
  });
});

describe('dates do not depend on the build machine time zone', () => {
  const savedTz = process.env.TZ;
  beforeEach(() => {
    process.env.TZ = 'America/Los_Angeles';
  });
  afterEach(() => {
    process.env.TZ = savedTz;
  });

  it('a date-only pubDate keeps its calendar day when no time zone is configured', () => {
    // z.coerce.date('2025-11-01') is UTC midnight.
    const d = new Date('2025-11-01');
    expect(core.formatListDate(d)).toBe('2025.11.01');
    expect(core.formatLongDate(d)).toBe('November 1, 2025');
    expect(toPost(entry('a', '2025-11-01')).dateText).toBe('2025.11.01');
    expect(core.countByYear([{ pubDate: new Date('2025-01-01') }])).toEqual([{ year: 2025, count: 1 }]);
  });

  it('an explicit time zone still wins', () => {
    expect(core.formatListDate(new Date('2025-11-01T00:30:00+08:00'), 'Asia/Taipei')).toBe('2025.11.01');
  });
});

describe('rssItems', () => {
  const rssItems = (core as Record<string, any>).rssItems;
  const posts = [entry('old', '2024-01-01'), entry('new', '2025-06-01'), entry('mid', '2024-12-01')].map(toPost);

  it('is exported', () => {
    expect(typeof rssItems).toBe('function');
  });

  it('sorts newest first and keeps only feed fields', () => {
    const items = rssItems(posts);
    expect(items.map((i: any) => i.link)).toEqual(['/post/new/', '/post/mid/', '/post/old/']);
    expect(Object.keys(items[0]).sort()).toEqual(['categories', 'description', 'link', 'pubDate', 'title']);
    expect(items[0]).toEqual({
      title: 'Title new',
      description: 'new desc',
      pubDate: posts[1].pubDate,
      link: '/post/new/',
      categories: ['Guides', 'Alpha', 'Beta'],
    });
  });

  it('applies an optional limit', () => {
    expect(rssItems(posts, 2).map((i: any) => i.link)).toEqual(['/post/new/', '/post/mid/']);
    expect(rssItems(posts, undefined)).toHaveLength(3);
  });

  it('is used by the rss.xml endpoint', () => {
    const rss = read('src/pages/[...rss].js');
    expect(rss).toContain('rssItems(');
    expect(rss).not.toContain('...post.data');
  });
});

describe('toSearchData', () => {
  const toSearchData = (core as Record<string, any>).toSearchData;

  it('is exported', () => {
    expect(typeof toSearchData).toBe('function');
  });

  it('sorts newest first regardless of input order and maps the search fields', () => {
    const posts = [entry('old', '2024-01-01'), entry('new', '2025-06-01')].map(toPost);
    const data = toSearchData(posts);
    expect(data.map((d: any) => d.slug)).toEqual(['new', 'old']);
    expect(data[0]).toEqual({
      slug: 'new',
      title: 'Title new',
      description: 'new desc',
      category: 'Guides',
      tags: ['Alpha', 'Beta'],
      pubDate: posts[1].isoDate,
      date: posts[1].dateText,
    });
  });

  it('builds the separate search index', () => {
    expect(read('src/pages/search-index.json.ts')).toContain('toSearchData(');
  });
});

describe('dead code and shared post meta', () => {
  it('src/lib/blog.ts is removed and no longer exported', () => {
    expect(existsSync(join(root, 'src/lib/blog.ts'))).toBe(false);
    expect(read('src/lib/index.ts')).not.toContain('./blog');
  });

  it('PostMeta renders category, date and optional reading time for list components', () => {
    const meta = read('src/components/ui/PostMeta.astro');
    expect(meta).toContain('<time');
    expect(meta).toContain('readingMinutes');
    for (const f of [
      'src/components/post-list/PostRow.astro',
      'src/components/rail/RandomPosts.astro',
      'src/components/post/PostFooter.astro',
    ]) {
      const s = read(f);
      expect(s, f).toMatch(/import PostMeta from ['"][^'"]*\/ui\/PostMeta\.astro['"]/);
      expect(s, f).toContain('<PostMeta');
      expect(s, f).not.toContain('.dateText}');
    }
  });
});
