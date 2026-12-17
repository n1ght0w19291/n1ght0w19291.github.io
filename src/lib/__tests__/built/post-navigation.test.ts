/**
 * Migration tasks D and E on built pages: callouts in a real post, child-post breadcrumb,
 * sibling navigation and the back-to-top button. Needs `pnpm build`.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dist, hrefs, page, redirectTarget, section } from './helpers';

/** Parents with child posts in sub-folders (the testing group is all drafts). */
const PARENTS = ['picoctf', 'dreamhack', 'hacker101', 'cyberdefenders'];

it('resolves challenge and table of contents links to the rendered headings', () => {
  const html = page('/post/pre-exam2025/')!;
  const targets = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const links = hrefs(html).filter((href) => href.startsWith('#') && href.length > 1);
  expect(links).toContain('#tomorin-db-');
  expect(links.filter((href) => !targets.has(decodeURIComponent(href.slice(1))))).toEqual([]);
});

function children(parent: string): string[] {
  const dir = join(dist, 'post', parent);
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'index.html')))
    .map((d) => `/post/${parent}/${d.name}/`)
    .filter((p) => !redirectTarget(readFileSync(join(dist, p, 'index.html'), 'utf8')));
}

const breadcrumb = (html: string) => section(html, /<nav[^>]*aria-label=["']Breadcrumb["'][^>]*>/i, 'nav');
const siblingNav = (html: string) => section(html, /<nav[^>]*aria-label=["']Sibling posts["'][^>]*>/i, 'nav');

describe('child posts', () => {
  it.each(PARENTS)('%s has built child pages', (parent) => {
    expect(children(parent).length).toBeGreaterThanOrEqual(2);
  });

  it.each(PARENTS)('%s children show a breadcrumb that links back to the parent', (parent) => {
    const bad: string[] = [];
    for (const child of children(parent)) {
      const nav = breadcrumb(page(child)!);
      if (!nav || !hrefs(nav).includes(`/post/${parent}/`)) bad.push(child);
    }
    expect(bad).toEqual([]);
  });

  it.each(PARENTS)('%s children link to siblings in the same group, never to themselves', (parent) => {
    const siblings = new Set(children(parent));
    const bad: string[] = [];
    for (const child of siblings) {
      const nav = siblingNav(page(child)!);
      const links = nav ? hrefs(nav) : [];
      const inGroup = links.filter((l) => siblings.has(l));
      if (inGroup.length < 1 || links.includes(child) || links.some((l) => l.startsWith('/post/') && !siblings.has(l))) {
        bad.push(`${child}: ${JSON.stringify(links)}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('the first and last child in a group link only one way', () => {
    for (const parent of PARENTS) {
      const counts = children(parent).map((c) => hrefs(siblingNav(page(c)!) ?? '').filter((l) => l.startsWith('/post/')).length);
      expect(counts.filter((n) => n === 1).length, parent).toBe(2);
    }
  });

  it('a top-level post keeps the theme breadcrumb (no parent post link) and has no sibling nav', () => {
    const html = page('/post/ductf2025/');
    expect(html).toBeDefined();
    const nav = breadcrumb(html!);
    expect(nav).toBeDefined();
    expect(hrefs(nav!).filter((l) => l.startsWith('/post/'))).toEqual([]);
    expect(siblingNav(html!)).toBeUndefined();
  });

  it('a child breadcrumb keeps the theme links and adds the parent post', () => {
    const nav = breadcrumb(page('/post/picoctf/msb/')!);
    expect(nav).toBeDefined();
    const links = hrefs(nav!);
    expect(links).toContain('/archive/');
    expect(links).toContain('/post/picoctf/');
  });
});

describe('back to top', () => {
  it.each(['/post/ductf2025/', '/post/picoctf/msb/'])('%s has a back-to-top control', (path) => {
    const html = page(path);
    expect(html).toBeDefined();
    expect(html).toMatch(/data-back-to-top/);
  });
});

describe('callouts in a real post', () => {
  it('picoCTF2025 renders its :::note blocks as callouts', () => {
    const html = page('/post/picoctf2025/');
    expect(html).toBeDefined();
    expect((html!.match(/data-callout="note"/g) ?? []).length).toBe(3);
    expect(html).toMatch(/class="callout-title"[^>]*>\s*團隊排名/);
    expect(html).not.toMatch(/:::note/);
  });
});
