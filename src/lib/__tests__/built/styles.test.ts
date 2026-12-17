import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, it } from 'vitest';
import { dist, fileExists, page, walk } from './helpers';

it('ships the local school logos used by the About page', () => {
  for (const path of ['/assets/images/school/UT.png', '/assets/images/school/ZSGH.png']) {
    expect(page('/about/')).toContain(path);
    expect(fileExists(path), path).toBe(true);
  }
});

const stylesheets = (html: string) =>
  [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);

it('ships the layout in the head even if external stylesheets fail', () => {
  const missing: string[] = [];
  const fonts = stylesheets(page('/archive/category/')!);
  for (const file of walk(dist).filter((path) => path.endsWith('.html'))) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes('id="swup-shell"')) continue;
    const head = html.split('</head>', 1)[0];
    const css = [...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
    // Cover the shell, Tailwind, global rules, scoped header and theme tokens.
    const rules = [
      /\.shell\s*\{[^}]*display:\s*grid/,
      /\.sticky\s*\{[^}]*position:\s*sticky/,
      /\.skip-link\s*\{[^}]*position:\s*absolute/,
      /\.hdr\b[^{]*\{[^}]*display:\s*(flex|grid)/,
      /--color-bg-default:/,
    ];
    const path = relative(dist, file);
    if (!rules.every((rule) => rule.test(css))) missing.push(path);
    // Markdown cached before a rebuild can still reference a retired code stylesheet.
    expect(stylesheets(html), path).toEqual(fonts);
    if (html.includes('class="expressive-code"')) {
      expect(/<style[^>]*>\s*\.expressive-code\s*\{[^}]*--ec-uiFontFml/.test(html), path).toBe(true);
    }
  }
  expect(page('/archive/category/')).toContain('id="swup-shell"');
  expect(missing).toEqual([]);
});

it('keeps the font tables in a cacheable stylesheet', () => {
  const links = stylesheets(page('/archive/category/')!);
  expect(links).toHaveLength(1);
  const fonts = readFileSync(join(dist, links[0]), 'utf8');
  expect(fonts).toContain('Noto Sans TC Variable');
  expect(fonts).toContain('JetBrains Mono Variable');
  expect(fonts).toContain('unicode-range:');
});
