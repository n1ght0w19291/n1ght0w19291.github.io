/**
 * T3: a post can set `lang` in its frontmatter. It changes <html lang>, og:locale, dates and
 * reading-time counting for that post. Interface text stays global (src/config/ui.ts).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LANGUAGES, LOCALE } from '../../config/ui';
import { resolveLocale } from '../utils/locale';
import { formatLongDate, toPost, type PostSource } from '../posts-core';
import { getWordCount } from '../utils/readingTime';

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), 'utf8');

function entry(lang?: string): PostSource {
  return {
    id: 'sample',
    body: 'Fabricated body',
    data: {
      title: 'Sample',
      description: 'Sample desc',
      pubDate: new Date('2025-08-07T12:00:00+08:00'),
      tags: [],
      category: 'Guides',
      ...(lang ? { lang } : {}),
    } as PostSource['data'],
  };
}

describe('LANGUAGES and resolveLocale', () => {
  it('knows the common locales', () => {
    expect(LANGUAGES.en).toEqual({ lang: 'en', ogLocale: 'en_US', dates: 'en-US' });
    expect(LANGUAGES['zh-TW']).toEqual({ lang: 'zh-TW', ogLocale: 'zh_TW', dates: 'zh-TW' });
    expect(LANGUAGES['zh-CN']).toEqual({ lang: 'zh-CN', ogLocale: 'zh_CN', dates: 'zh-CN' });
    expect(LANGUAGES.ja).toEqual({ lang: 'ja', ogLocale: 'ja_JP', dates: 'ja-JP' });
    expect(LANGUAGES.ko).toEqual({ lang: 'ko', ogLocale: 'ko_KR', dates: 'ko-KR' });
  });

  it('falls back to the site LOCALE', () => {
    expect(resolveLocale(undefined)).toEqual(LOCALE);
    expect(resolveLocale('')).toEqual(LOCALE);
    expect(resolveLocale('xx-unknown')).toEqual(LOCALE);
  });

  it('resolves a known language', () => {
    expect(resolveLocale('zh-TW')).toEqual(LANGUAGES['zh-TW']);
    expect(resolveLocale('ja')).toEqual(LANGUAGES.ja);
  });
});

describe('per-post dates', () => {
  it('formatLongDate takes an optional locale', () => {
    const d = new Date('2025-11-01T00:30:00+08:00');
    expect(formatLongDate(d, 'Asia/Taipei', 'zh-TW')).toBe('2025年11月1日');
    expect(formatLongDate(d, 'Asia/Taipei')).toBe('November 1, 2025');
  });

  it('toPost carries lang and formats longDate in it', () => {
    const zh = toPost(entry('zh-TW'));
    expect(zh.lang).toBe('zh-TW');
    expect(zh.longDate).toBe('2025年8月7日');
    expect(zh.dateText).toBe('2025.08.07');
  });

  it('toPost without lang uses the site locale', () => {
    const en = toPost(entry());
    expect(en.lang).toBe(LOCALE.lang);
    expect(en.longDate).toBe('August 7, 2025');
  });
});

describe('reading time counts CJK scripts', () => {
  it('counts kana, hangul and han as one unit each, Latin by word', () => {
    expect(getWordCount('こんにちは')).toBe(5);
    expect(getWordCount('カタカナ')).toBe(4);
    expect(getWordCount('안녕하세요')).toBe(5);
    expect(getWordCount('Hello 世界')).toBe(3);
    expect(getWordCount('中文和 English 混合')).toBe(6);
  });
});

describe('wiring', () => {
  it('schema accepts an optional lang limited to LANGUAGES', () => {
    const schema = read('src/content.config.ts');
    expect(schema).toMatch(/lang\s*:/);
    expect(schema).toContain('LANGUAGES');
  });

  it('Layout and BaseHead take lang from props instead of the global LOCALE', () => {
    const layout = read('src/layouts/Layout.astro');
    expect(layout).not.toContain('lang={LOCALE.lang}');
    expect(layout).toMatch(/lang\?\s*:/);
    const head = read('src/components/BaseHead.astro');
    expect(head).not.toContain('content={LOCALE.ogLocale}');
    expect(head).toMatch(/lang\?\s*:/);
  });

  it('the post layout passes the post language through', () => {
    expect(read('src/layouts/Post.astro')).toMatch(/lang=\{post\.lang\}/);
  });

  it('the updated date uses the post language', () => {
    expect(read('src/components/post/PostHeader.astro')).toMatch(/formatLongDate\(\s*post\.updatedDate\s*,[^)]*post\.lang/);
  });
});
