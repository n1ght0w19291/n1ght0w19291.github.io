/**
 * ChallengeCard links on the production build: every in-page link must land on a rendered
 * id, and a link built from the challenge name must not be ambiguous (the page has no
 * "<id>-1", i.e. no second heading with the same slug). Needs `pnpm build`.
 */
import { relative, sep } from 'node:path';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dist, walk } from './helpers';

interface CardLink {
  id: string;
  from: 'name' | 'anchor';
}

const pages = walk(dist)
  .filter((p) => p.endsWith('index.html'))
  .map((p) => ({ path: `/${relative(dist, p).split(sep).join('/').replace(/index\.html$/, '')}`, html: readFileSync(p, 'utf8') }))
  .filter(({ html }) => html.includes('data-challenge-link'));

function cardLinks(html: string): CardLink[] {
  return [...html.matchAll(/<a\b[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => tag.includes('data-challenge-link'))
    .map((tag) => ({
      id: decodeURIComponent(tag.match(/href="#([^"]+)"/)![1]),
      from: tag.match(/data-challenge-link="(name|anchor)"/)![1] as CardLink['from'],
    }));
}

function ids(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

describe('ChallengeCard links', () => {
  it('finds pages with challenge cards', () => {
    expect(pages.length).toBeGreaterThan(0);
  });

  it.each(pages.map((p) => [p.path, p.html]))('%s: every link lands on a unique heading', (_path, html) => {
    const present = ids(html);
    const links = cardLinks(html);
    expect(links.length).toBeGreaterThan(0);
    const missing = links.filter((l) => !present.has(l.id)).map((l) => l.id);
    expect(missing, 'card links with no matching id on the page').toEqual([]);
    const ambiguous = links.filter((l) => l.from === 'name' && present.has(`${l.id}-1`)).map((l) => l.id);
    expect(ambiguous, 'repeated heading slugs: set `anchor` on these challenges').toEqual([]);
  });
});
