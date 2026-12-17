/** Migration task C: social share images and redirects from the old URLs. Needs `pnpm build`. */
import { readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dist, fileExists, isPng, metaContent, page, redirectTarget, root, toSitePath, walk } from './helpers';

const oldUrls = readFileSync(join(root, 'src', 'lib', '__tests__', 'fixtures', 'old-urls.txt'), 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map((p) => `/${p}`);

/** Built post pages that are real pages, not redirect stubs. */
const postPages = walk(join(dist, 'post'))
  .filter((p) => p.endsWith('index.html'))
  .map((p) => ({ path: `/${relative(dist, p).split(sep).join('/').replace(/index\.html$/, '')}`, html: readFileSync(p, 'utf8') }))
  .filter((p) => !redirectTarget(p.html));

describe('old URLs keep working', () => {
  it('the fixture covers the old site', () => {
    expect(oldUrls.length).toBe(101);
  });

  it.each(oldUrls)('%s resolves to a real page', (url) => {
    const html = page(url);
    expect(html, `${url} is missing from dist`).toBeDefined();
    const target = redirectTarget(html!);
    if (target === undefined) return;
    expect(target).not.toBe(url);
    const landing = page(target);
    expect(landing, `${url} redirects to ${target}, which does not exist`).toBeDefined();
    expect(redirectTarget(landing!), `${url} -> ${target} is a redirect chain`).toBeUndefined();
  });

  it('old post URLs land on the matching new post', () => {
    const bad: string[] = [];
    for (const url of oldUrls.filter((u) => /^\/posts\/(?!\d+\/$).+/.test(u))) {
      const target = redirectTarget(page(url) ?? '') ?? '';
      const oldSlug = url.replace(/^\/posts\//, '');
      if (target.toLowerCase() !== `/post/${oldSlug}`.toLowerCase()) bad.push(`${url} -> ${target}`);
    }
    expect(bad).toEqual([]);
  });

  it('old tag URLs land on a tag page or the tag index', () => {
    const bad = oldUrls
      .filter((u) => u.startsWith('/tags/'))
      .map((u) => [u, redirectTarget(page(u) ?? '') ?? ''])
      .filter(([, t]) => !t.startsWith('/archive/tag/'))
      .map(([u, t]) => `${u} -> ${t}`);
    expect(bad).toEqual([]);
  });
});

describe('social share images', () => {
  it('the home page uses a generated /og.png', () => {
    const og = metaContent(page('/')!, 'og:image');
    expect(og && toSitePath(og)).toBe('/og.png');
    expect(isPng('/og.png')).toBe(true);
  });

  it('there are built post pages to check', () => {
    expect(postPages.length).toBeGreaterThanOrEqual(70);
  });

  it('every post has its own share image that exists (never the default)', () => {
    const bad: string[] = [];
    for (const { path, html } of postPages) {
      const og = metaContent(html, 'og:image');
      const sitePath = og ? toSitePath(og) : '';
      if (!og || sitePath === '/og-default.png' || !fileExists(sitePath)) bad.push(`${path}: ${og}`);
    }
    expect(bad).toEqual([]);
  });

  it('posts without a cover get a generated PNG', () => {
    const generated = postPages
      .map(({ html }) => toSitePath(metaContent(html, 'og:image') ?? ''))
      .filter((p) => !p.startsWith('/images/'));
    expect(generated.length).toBeGreaterThan(0);
    expect(generated.filter((p) => !isPng(p))).toEqual([]);
  });

  it.each(['carbon-diary', 'portal', 'utcssa-official-website'])('project %s has its own share image', (slug) => {
    const og = metaContent(page(`/projects/${slug}/`)!, 'og:image');
    const sitePath = og ? toSitePath(og) : '';
    expect(sitePath).not.toBe('/og-default.png');
    expect(fileExists(sitePath)).toBe(true);
  });
});
