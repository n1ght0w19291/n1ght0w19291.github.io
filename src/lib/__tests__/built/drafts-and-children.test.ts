/**
 * Tasks I and J on the production build: drafts never leak, child posts stay out of the
 * listings (but stay on tag pages), and parent posts list their children. Needs `pnpm build`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../../config/site';
import { dist, hrefs, page, redirectTarget, root, walk } from './helpers';

const PARENTS = ['picoctf', 'dreamhack', 'hacker101', 'cyberdefenders'];
const isChild = (href: string) => new RegExp(`^/post/(${PARENTS.join('|')})/[^/]+/$`).test(href);

function children(parent: string): string[] {
  const dir = join(dist, 'post', parent);
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'index.html')))
    .map((d) => `/post/${parent}/${d.name}/`)
    .filter((p) => !redirectTarget(readFileSync(join(dist, p, 'index.html'), 'utf8')));
}

/** All built html pages under a dist folder, as site paths, redirect stubs excluded. */
function pagesUnder(folder: string): string[] {
  const base = join(dist, folder);
  if (!existsSync(base)) return [];
  return walk(base)
    .filter((p) => p.endsWith('index.html'))
    .map((p) => `/${relative(dist, p).split(sep).join('/').replace(/index\.html$/, '')}`)
    .filter((p) => !redirectTarget(page(p)!));
}

const homePages = ['/', ...readdirSync(dist).filter((d) => /^\d+$/.test(d)).map((d) => `/${d}/`)];

/** Draft posts in the source tree (frontmatter isDraft: true), by file. */
const draftFiles = walk(join(root, 'src', 'content', 'blog'))
  .filter((p) => /\.mdx?$/.test(p))
  .filter((p) => /^isDraft:\s*true\s*$/m.test(readFileSync(p, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''));

/** Titles of draft posts. */
const draftTitles = draftFiles.map((p) => readFileSync(p, 'utf8').match(/^title:\s*["']?(.+?)["']?\s*$/m)![1]);

describe('drafts stay out of the production build', () => {
  it('the shared search index contains every published article exactly once', () => {
    const index: { slug: string }[] = JSON.parse(readFileSync(join(dist, 'search-index.json'), 'utf8'));
    expect(index.map((p) => '/post/' + p.slug + '/').sort()).toEqual(pagesUnder('post').sort());
    expect(page('/')!).not.toContain('&quot;posts&quot;:[');
  });

  it('there are draft posts to check', () => {
    expect(draftFiles.length).toBeGreaterThanOrEqual(3);
  });

  it('no page title in dist is a draft title', () => {
    const bad: string[] = [];
    for (const file of walk(dist).filter((p) => p.endsWith('.html'))) {
      const title = readFileSync(file, 'utf8').match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
      if (draftTitles.some((t) => title.startsWith(`${t} |`) || title === t)) bad.push(relative(dist, file));
    }
    expect(bad).toEqual([]);
  });

  it('RSS, sitemap and listings never mention a draft title', () => {
    const rss = SITE_CONFIG.rss ? readFileSync(join(dist, 'rss.xml'), 'utf8') : '';
    const listings = [...homePages, '/archive/', ...pagesUnder('archive/category'), ...pagesUnder('archive/tag')].map((p) => page(p)!);
    const bad = draftTitles.filter((t) => rss.includes(`<title>${t}</title>`) || listings.some((html) => html.includes(`>${t}<`)));
    expect(bad).toEqual([]);
    const sitemap = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8');
    expect(sitemap).not.toMatch(/\/post\/testing\//);
  });

  it('no image a draft embeds is emitted to _astro', () => {
    const shipped = readdirSync(join(dist, '_astro'));
    const draftImages = draftFiles.flatMap((p) =>
      [...readFileSync(p, 'utf8').matchAll(/!\[[^\]]*\]\(<?([^)>\s]+\.(?:png|jpe?g|gif|webp|avif))/gi)]
        .map((m) => decodeURIComponent(m[1]).split('/').pop()!.replace(/\.[^.]+$/, '')),
    );
    expect(draftImages.length).toBeGreaterThan(0);
    expect(shipped.filter((f) => draftImages.some((name) => f.startsWith(`${name}.`)))).toEqual([]);
  });

  it('a draft that renders a Draft badge in dev ships no badge in production', () => {
    const html = page('/post/picoctf/msb/')!;
    expect(html).not.toMatch(/data-draft-badge/);
  });
});

describe('child posts stay out of listings', () => {
  it.each(homePages)('home page %s links to no child post', (p) => {
    expect(hrefs(page(p)!).filter(isChild)).toEqual([]);
  });

  it('/archive/ links to no child post', () => {
    expect(hrefs(page('/archive/')!).filter(isChild)).toEqual([]);
  });

  it('category pages link to no child post', () => {
    const pages = pagesUnder('archive/category');
    expect(pages.length).toBeGreaterThan(1);
    const bad = pages.flatMap((p) => hrefs(page(p)!).filter(isChild).map((h) => `${p}: ${h}`));
    expect(bad).toEqual([]);
  });

  it('only publishes top-level posts to RSS when enabled', () => {
    if (!SITE_CONFIG.rss) {
      expect(existsSync(join(dist, 'rss.xml'))).toBe(false);
      return;
    }
    const links = [...readFileSync(join(dist, 'rss.xml'), 'utf8').matchAll(/<link>([^<]+)<\/link>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, ''));
    expect(links.filter(isChild)).toEqual([]);
    expect(links.filter((l) => /^\/post\/[^/]+\/$/.test(l)).length).toBeGreaterThan(5);
  });

  it('the Practice category still lists the parent posts', () => {
    const links = hrefs(page('/archive/category/Practice/')!);
    for (const parent of PARENTS) expect(links).toContain(`/post/${parent}/`);
  });

  it('top-level posts: previous/next and related posts never point to a child post', () => {
    const navOf = (html: string, label: RegExp) => {
      const m = label.exec(html);
      if (!m) return '';
      const tag = html.slice(m.index + 1).match(/^[a-z]+/)![0];
      return html.slice(m.index, html.indexOf(`</${tag}>`, m.index));
    };
    const topLevel = pagesUnder('post').filter((p) => /^\/post\/[^/]+\/$/.test(p));
    expect(topLevel.length).toBeGreaterThan(5);
    const bad: string[] = [];
    for (const p of topLevel) {
      const html = page(p)!;
      const prevNext = navOf(html, /<nav[^>]*aria-label=["']Previous and next posts["'][^>]*>/);
      const related = navOf(html, /<[a-z]+[^>]*(?:aria-label=["']Related posts["']|data-related-posts)[^>]*>/);
      for (const h of [...hrefs(prevNext), ...hrefs(related)].filter(isChild)) bad.push(`${p} -> ${h}`);
    }
    expect(bad).toEqual([]);
  });

  it('child posts use the sibling nav instead of the theme previous/next', () => {
    const html = page('/post/picoctf/msb/')!;
    expect(html).not.toMatch(/aria-label=["']Previous and next posts["']/);
    expect(html).toMatch(/aria-label=["']Sibling posts["']/);
  });

  it('tag pages still list child posts', () => {
    const links = hrefs(page('/archive/tag/Dreamhack/')!);
    expect(links.filter((l) => l.startsWith('/post/dreamhack/') && isChild(l)).length).toBeGreaterThanOrEqual(10);
  });
});

describe('parent posts list their children', () => {
  const childList = (html: string) => {
    const start = html.search(/<[a-z]+[^>]*data-child-list[^>]*>/);
    if (start === -1) return undefined;
    const tag = html.slice(start + 1).match(/^[a-z]+/)![0];
    return html.slice(start, html.indexOf(`</${tag}>`, start));
  };
  const published = (html: string) => html.match(/<time[^>]*datetime="([^"]+)"/)?.[1] ?? '';

  it.each(PARENTS)('/post/%s/ lists every published child, oldest first', (parent) => {
    const html = page(`/post/${parent}/`);
    expect(html).toBeDefined();
    const list = childList(html!);
    expect(list, 'no element with data-child-list').toBeDefined();
    const listed = hrefs(list!).filter(isChild);
    const expected = children(parent)
      .map((url) => ({ url, date: published(page(url)!) }))
      .sort((a, b) => a.date.localeCompare(b.date) || a.url.localeCompare(b.url))
      .map((c) => c.url);
    expect(listed).toEqual(expected);
  });

  it('child rows show topic tags but not the series tag', () => {
    const list = childList(page('/post/dreamhack/')!)!;
    expect(list).toMatch(/>\s*Web\s*</);
    expect(list).not.toMatch(/>\s*Dreamhack\s*</);
    expect(list).not.toMatch(/<a[^>]*href="\/archive\/tag\//);
  });

  it('a top-level post without children has no child list', () => {
    expect(childList(page('/post/ductf2025/')!)).toBeUndefined();
  });
});
