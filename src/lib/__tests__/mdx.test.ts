/**
 * T4: MDX support.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getWordCount } from '../utils/readingTime';

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), 'utf8');

describe('MDX integration', () => {
  it('@astrojs/mdx is a dependency', () => {
    const pkg = JSON.parse(read('package.json'));
    expect({ ...pkg.dependencies, ...pkg.devDependencies }).toHaveProperty('@astrojs/mdx');
  });

  it('is registered after Expressive Code', () => {
    const cfg = read('astro.config.mjs');
    expect(cfg).toMatch(/import\s+mdx\s+from\s+['"]@astrojs\/mdx['"]/);
    const ec = cfg.indexOf('ExpressiveCode(');
    const mdx = cfg.indexOf('mdx(');
    expect(ec).toBeGreaterThan(-1);
    expect(mdx).toBeGreaterThan(ec);
  });

  it('ships at least one example .mdx post', () => {
    const mdxPosts = readdirSync(join(root, 'src/content/blog')).filter((f) => f.endsWith('.mdx'));
    expect(mdxPosts.length).toBeGreaterThan(0);
  });
});

describe('reading time ignores MDX syntax', () => {
  it('skips import and export lines', () => {
    const body = [
      "import Callout from '../../components/mdx/Callout.astro';",
      "export const meta = { draft: false };",
      '',
      'Hello world',
    ].join('\n');
    expect(getWordCount(body)).toBe(2);
  });

  it('skips JSX tags and attributes but keeps their text children', () => {
    expect(getWordCount('<Callout type="note" title="ignored words">Hello world</Callout>')).toBe(2);
    expect(getWordCount('<Chart data={[1, 2, 3]} label="nope" />\n\nOne two three')).toBe(3);
  });

  it('skips JSX expressions', () => {
    expect(getWordCount('Value is {props.someValue} here')).toBe(3);
  });

  it('keeps import/export words inside normal prose', () => {
    expect(getWordCount('We import data and export reports.')).toBe(6);
  });
});
