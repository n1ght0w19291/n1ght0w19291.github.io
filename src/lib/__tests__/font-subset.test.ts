/**
 * Task G: the CJK font used for share images is subset from the full source font
 * on every build, so any character a post uses is always present.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as fontkit from 'fontkit';
import { afterAll, describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../config/site';

const root = process.cwd();
const script = join(root, 'scripts', 'subset-fonts.mjs');
const sourceFont = join(root, 'scripts', 'fonts', 'gen-sen-rounded-tw.otf');
const subsetFont = join(root, 'src', 'utils', 'og', 'fonts', 'gen-sen-rounded-tw-subset.ttf');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> };

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Title and description of every post and project (drafts included). */
function frontmatterText(): string {
  return ['blog', 'projects']
    .flatMap((c) => walk(join(root, 'src', 'content', c)))
    .filter((p) => /\.mdx?$/.test(p))
    .map((p) => {
      const fm = readFileSync(p, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      return ['title', 'description'].map((k) => fm.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1] ?? '').join(' ');
    })
    .join(' ');
}

/** Non-ASCII, non-space characters: what the CJK font must cover. */
const needed = (text: string) => [...new Set([...text].filter((ch) => ch.codePointAt(0)! > 0x7f && !/\s/.test(ch)))];

function missingGlyphs(fontFile: string, chars: string[]): string[] {
  const font = fontkit.create(readFileSync(fontFile)) as unknown as { hasGlyphForCodePoint(cp: number): boolean };
  return chars.filter((ch) => !font.hasGlyphForCodePoint(ch.codePointAt(0)!));
}

const temp = mkdtempSync(join(tmpdir(), 'subset-'));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

describe('font subset pipeline', () => {
  it('the full source font is in the repo', () => {
    expect(existsSync(sourceFont)).toBe(true);
  });

  it('package.json has a fonts:subset script and build runs it first', () => {
    expect(pkg.scripts['fonts:subset']).toMatch(/scripts\/subset-fonts\.mjs/);
    expect(pkg.scripts.build).toMatch(/^pnpm (run )?fonts:subset &&/);
  });

  it('the committed subset covers every character in titles, descriptions and the site config', () => {
    expect(existsSync(subsetFont)).toBe(true);
    const chars = needed(frontmatterText() + SITE_CONFIG.title + SITE_CONFIG.description + SITE_CONFIG.author);
    expect(chars.length).toBeGreaterThan(20);
    expect(missingGlyphs(subsetFont, chars)).toEqual([]);
  });

  it('is much smaller than the source font', () => {
    expect(statSync(subsetFont).size).toBeLessThan(statSync(sourceFont).size / 4);
  });

  it('picks up characters from new content when it runs', () => {
    // Fabricated post with characters no real post uses.
    const contentDir = join(temp, 'content', 'blog');
    mkdirSync(contentDir, { recursive: true });
    writeFileSync(
      join(contentDir, 'fake.md'),
      '---\ntitle: "測試鑫淼犇驫"\ndescription: "龘靐齉爩"\npubDate: 2026-01-01\n---\n\n正文也有字：麤鱻\n',
    );
    const out = join(temp, 'out.ttf');
    // Both outputs go to the temp dir, so the test never overwrites the committed fonts.
    const web = join(temp, 'out.woff2');
    execFileSync(process.execPath, [script, '--src', join(temp, 'content'), '--out', out, '--web', web], { cwd: root, stdio: 'pipe' });
    for (const file of [out, web]) {
      expect(existsSync(file)).toBe(true);
      expect(missingGlyphs(file, [...'測試鑫淼犇驫龘靐齉爩麤鱻'])).toEqual([]);
    }
  });
});
