/** Task K: the LinkedIn link from site.ts shows in the author block and on the About page. Needs `pnpm build`. */
import { describe, expect, it } from 'vitest';
import { AUTHOR } from '../../../config/site';
import { page } from './helpers';

const links = AUTHOR.links as Record<string, string>;

function linkedinAnchor(html: string): string | undefined {
  return html.match(/<a\b[^>]*aria-label=["']LinkedIn["'][^>]*>/i)?.[0] ?? html.match(/<a\b[^>]*href=["'][^"']*linkedin\.com[^"']*["'][^>]*>/i)?.[0];
}

describe('LinkedIn link', () => {
  it('is configured', () => {
    expect(links.linkedin).toMatch(/^https:\/\/(www\.)?linkedin\.com\//);
  });

  it.each(['/', '/about/'])('%s links to the configured LinkedIn profile in a new tab', (path) => {
    const a = linkedinAnchor(page(path)!);
    expect(a).toBeDefined();
    expect(a).toContain(`href="${links.linkedin}"`);
    expect(a).toMatch(/target="_blank"/);
    expect(a).toMatch(/rel="[^"]*noopener/);
  });

  it('GitHub and email links are filled in', () => {
    expect(links.github).toMatch(/^https:\/\/github\.com\/[^/]+/);
    expect(links.email).toMatch(/^mailto:.+@.+/);
    const home = page('/')!;
    expect(home).toContain(`href="${links.github}"`);
    expect(home).toContain(`href="${links.email}"`);
  });
});
