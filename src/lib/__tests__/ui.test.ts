/**
 * Interface text lives in src/config/ui.ts. Components, layouts, pages and scripts must not
 * hard-code CJK text, so translating the theme only means editing that one file.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = join(process.cwd(), 'src');
const dirs = ['components', 'layouts', 'pages', 'scripts', 'styles'].map((d) => join(src, d));
const CJK = /[　-〿一-鿿＀-￯]/;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

describe('interface text', () => {
  it('has no hard-coded CJK text outside src/config/ui.ts', () => {
    const offenders = dirs
      .flatMap(walk)
      .filter((f) => /\.(astro|ts|tsx|js|jsx|css)$/.test(f))
      .flatMap((f) =>
        readFileSync(f, 'utf8')
          .split('\n')
          .map((line, i) => (CJK.test(line) ? `${relative(src, f)}:${i + 1}` : ''))
          .filter(Boolean),
      );
    expect(offenders).toEqual([]);
  });
});
