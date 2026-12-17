/**
 * Task L: SITE_CONFIG.rss switches the RSS feed and every RSS link/block on or off.
 * Checks the current dist/ against the current setting. Needs `pnpm build`.
 * Run the build and these tests with the same PUBLIC_ENABLE_RSS setting.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_CONFIG } from '../../../config/site';
import { UI } from '../../../config/ui';
import { dist, page, walk } from './helpers';

const rssOn = import.meta.env.PUBLIC_ENABLE_RSS === 'true';
const htmlFiles = walk(dist).filter((p) => p.endsWith('.html'));

describe('RSS switch', () => {
  it('only enables RSS when explicitly requested', () => {
    expect(SITE_CONFIG.rss).toBe(rssOn);
  });

  if (rssOn) {
    it('builds /rss.xml', () => {
      expect(existsSync(join(dist, 'rss.xml'))).toBe(true);
    });

    it('advertises the feed and shows the subscribe block on the home page', () => {
      const home = page('/')!;
      expect(home).toMatch(/<link[^>]+type="application\/rss\+xml"[^>]+href="\/rss\.xml"/);
      expect(home).toContain(UI.rail.subscribeButton);
      expect(home).toMatch(/aria-label="RSS"/);
    });

    it('links the feed from the About page', () => {
      expect(page('/about/')!).toContain('href="/rss.xml"');
    });
  } else {
    it('does not build /rss.xml', () => {
      expect(existsSync(join(dist, 'rss.xml'))).toBe(false);
    });

    it('no page links to or advertises the feed', () => {
      const bad = htmlFiles.filter((f) => /\/rss\.xml|application\/rss\+xml/.test(readFileSync(f, 'utf8')));
      expect(bad).toEqual([]);
    });

    it('no page shows an RSS button, icon link or subscribe block', () => {
      const bad = htmlFiles.filter((f) => {
        const html = readFileSync(f, 'utf8');
        return html.includes(UI.rail.subscribeButton) || html.includes(UI.rail.subscribeText) || html.includes(`>${UI.about.feedLink}<`) || /aria-label="RSS"/.test(html);
      });
      expect(bad).toEqual([]);
    });
  }
});
