/**
 * Kaomoji listed in src/config/kaomoji.ts render as one unbreakable span.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import config from '../../../astro.config.mjs';

let render: (md: string) => Promise<string>;

beforeAll(async () => {
  if (!config.markdown?.processor) throw new Error('Missing Markdown processor');
  const processor = await config.markdown.processor.createRenderer({ syntaxHighlight: false });
  render = async (md: string) => (await processor.render(md)).code;
});

describe('kaomoji nowrap', () => {
  it('wraps a listed kaomoji in span.kaomoji', async () => {
    const html = await render('我太菜了 (╥﹏╥) 下次加油\n');
    expect(html).toContain('<span class="kaomoji">(╥﹏╥)</span>');
    expect(html).toContain('我太菜了 ');
    expect(html).toContain(' 下次加油');
  });

  it('wraps every occurrence, including inside emphasis', async () => {
    const html = await render('(╥﹏╥) 和 **(｡ŏ_ŏ)** 和 (╥﹏╥)\n');
    expect(html.match(/<span class="kaomoji">/g)).toHaveLength(3);
  });

  it('leaves inline code and code blocks untouched', async () => {
    const html = await render('`(╥﹏╥)`\n\n```\n(╥﹏╥)\n```\n');
    expect(html).not.toContain('class="kaomoji"');
  });

  it('ignores text that is not in the list', async () => {
    const html = await render('普通括號 (test) 不處理\n');
    expect(html).not.toContain('class="kaomoji"');
  });
});
