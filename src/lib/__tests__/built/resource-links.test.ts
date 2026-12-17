/**
 * `references` and `furtherReading` frontmatter render as link lists after the article body,
 * and a parent post's series list caps each row's visible tags. Needs `pnpm build`.
 */
import { describe, expect, it } from 'vitest';
import { page } from './helpers';

describe('resource links', () => {
  it('a post with references lists them under a References heading, after the body', () => {
    const html = page('/post/picoctf/perceptron-train-xor/')!;
    expect(html).toBeDefined();
    const heading = html.indexOf('id="references-heading"');
    expect(heading).toBeGreaterThan(html.indexOf('data-article-body'));
    expect(html.slice(heading)).toMatch(/<a href="https:\/\/medium\.com\/jameslearningnote\/[^"]+" target="_blank" rel="noopener noreferrer"/);
    expect(html.slice(heading)).toContain('第3.2講');
  });

  it('an empty furtherReading renders no Further reading list', () => {
    const html = page('/post/picoctf/perceptron-train-xnor/')!;
    expect(html).toContain('id="references-heading"');
    expect(html).not.toContain('id="further-reading-heading"');
  });
});

describe('series list tags', () => {
  it('shows at most three topics per row and folds the rest into a "+N" chip', () => {
    const html = page('/post/picoctf/')!;
    const row = html.match(/<li[^>]*>(?:(?!<\/li>)[\s\S])*picoMini by CMU-Africa[\s\S]*?<\/li>/)?.[0] ?? '';
    expect(row).not.toBe('');
    expect(row).toMatch(/>\+3</);
    expect(row).toMatch(/Pwn, Misc, Crypto/);
  });
});
