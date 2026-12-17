/**
 * Migration task D: callouts and spoilers render through the site's own markdown config.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import config from '../../../astro.config.mjs';

let render: (md: string) => Promise<string>;

beforeAll(async () => {
  if (!config.markdown?.processor) throw new Error('Missing Markdown processor');
  const processor = await config.markdown.processor.createRenderer({ syntaxHighlight: false });
  render = async (md: string) => (await processor.render(md)).code;
});

describe('callouts', () => {
  it('turns :::note into an aside with the default title', async () => {
    const html = await render(':::note\nBody text\n:::\n');
    expect(html).toMatch(/<aside[^>]*data-callout="note"/);
    expect(html).toMatch(/class="callout-title"[^>]*>\s*Note\s*</i);
    expect(html).toContain('Body text');
    expect(html).not.toContain(':::');
  });

  it('uses a custom label and keeps CJK text', async () => {
    const html = await render(':::note[團隊排名]\n第 1 名\n:::\n');
    expect(html).toMatch(/class="callout-title"[^>]*>\s*團隊排名\s*</);
    expect(html).toContain('第 1 名');
    expect(html).not.toMatch(/<p>[^<]*團隊排名[^<]*<\/p>\s*<p>第 1 名/);
  });

  it.each(['tip', 'warning', 'important', 'caution'])('supports :::%s', async (type) => {
    const html = await render(`:::${type}\nx\n:::\n`);
    expect(html).toMatch(new RegExp(`data-callout="${type}"`));
  });

  it('renders GitHub alert syntax > [!NOTE]', async () => {
    const html = await render('> [!NOTE]\n> Alert body\n');
    expect(html).toMatch(/data-callout="note"|markdown-alert-note/);
    expect(html).toContain('Alert body');
    expect(html).not.toContain('[!NOTE]');
  });

  it('leaves unknown directives and plain blockquotes alone', async () => {
    const quote = await render('> just a quote\n');
    expect(quote).toMatch(/<blockquote>/);
    expect(quote).not.toMatch(/data-callout/);
  });
});

describe('spoilers', () => {
  it('renders :::spoiler as a block spoiler with its label', async () => {
    const html = await render(':::spoiler[Answer]\nflag{fake}\n:::\n');
    expect(html).toMatch(/class="spoiler"[^>]*data-spoiler="block"/);
    expect(html).toMatch(/data-spoiler-label="Answer"/);
    expect(html).toContain('flag{fake}');
  });

  it('renders inline ||text|| as an inline spoiler', async () => {
    const html = await render('before ||hidden words|| after\n');
    expect(html).toMatch(/<span class="spoiler" data-spoiler="inline">hidden words<\/span>/);
    expect(html).toContain('before');
    expect(html).toContain('after');
    expect(html).not.toContain('||');
  });

  it('spans a hard line break inside an inline spoiler', async () => {
    const html = await render('測試 ||如果有換行  \n那|| 會怎麼樣\n');
    expect(html).toMatch(/<span class="spoiler" data-spoiler="inline">如果有換行<br>\s*那<\/span>/);
    expect(html).toContain('測試');
    expect(html).toContain('會怎麼樣');
    expect(html).not.toContain('||');
  });

  it('keeps inline formatting inside an inline spoiler', async () => {
    const html = await render('a ||**bold** and `code`|| b\n');
    expect(html).toMatch(
      /<span class="spoiler" data-spoiler="inline"><strong>bold<\/strong> and <code>code<\/code><\/span>/,
    );
  });

  it('leaves an unmatched || as plain text', async () => {
    const html = await render('only ||one **marker** here\n');
    expect(html).toContain('only ||one <strong>marker</strong> here');
    expect(html).not.toMatch(/data-spoiler/);
  });

  it('does not touch || inside inline code or code blocks', async () => {
    const inline = await render('use `a || b` here\n');
    expect(inline).toContain('a || b');
    expect(inline).not.toMatch(/data-spoiler/);
    const block = await render('```sh\ntrue || false\n```\n');
    expect(block).not.toMatch(/data-spoiler/);
  });
});
