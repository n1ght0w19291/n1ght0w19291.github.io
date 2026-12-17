/**
 * Right column of articles without a chapter TOC: the series list for child posts, related
 * posts otherwise, plus the copy-link and back-to-top buttons. Needs `pnpm build`.
 */
import { describe, expect, it } from 'vitest';
import { page } from './helpers';

/** The right-column aside of a built article page. */
function rightColumn(html: string): string {
  const start = html.indexOf('<aside class="shell-right"');
  expect(start).toBeGreaterThan(-1);
  return html.slice(start, html.indexOf('</aside>', start));
}

const items = (rail: string) => [...rail.matchAll(/<li[\s>][\s\S]*?<\/li>/g)].map((m) => m[0]);

describe('series rail', () => {
  it('a child post without a TOC lists a window of its series with itself marked current', () => {
    const rail = rightColumn(page('/post/dreamhack/csrf-2/')!);
    expect(rail).not.toContain('data-toc-link'); // not the chapter TOC
    const rows = items(rail);
    expect(rows.length).toBe(7);
    const current = rows.filter((r) => r.includes('aria-current="page"'));
    expect(current).toHaveLength(1);
    expect(current[0]).toContain('href="/post/dreamhack/csrf-2/"');
    expect(rows.indexOf(current[0])).toBe(3); // three before, three after
    expect(rail).toMatch(/href="\/post\/dreamhack\/"[^>]*>\s*All \d+ posts/);
    expect(rail).toContain('data-copy-link');
    expect(rail).toContain('data-back-top');
  });

  it('the first post of a series starts the window at itself', () => {
    const rows = items(rightColumn(page('/post/picoctf/n0s4n1ty1/')!));
    expect(rows[0]).toContain('aria-current="page"');
    expect(rows[0]).toMatch(/<i[^>]*>01<\/i>/);
  });

  it('a parent post without a TOC shows only the buttons', () => {
    for (const parent of ['picoctf', 'dreamhack', 'hacker101', 'cyberdefenders']) {
      const rail = rightColumn(page(`/post/${parent}/`)!);
      expect(rail).not.toMatch(/Related posts/);
      expect(items(rail)).toEqual([]);
      expect(rail).toContain('data-copy-link');
      expect(rail).toContain('data-back-top');
    }
  });

  it('articles with a TOC keep the chapter TOC', () => {
    const rail = rightColumn(page('/post/picoctf/perceptron-train-xor/')!);
    expect(rail).toContain('data-toc-link');
    expect(rail).toContain('data-copy-link');
  });
});
