/**
 * Migration task A: sample posts removed, tags reorganised, old avatar in place.
 * Walks src/content/blog recursively (tags.test.ts only checks the top level).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALLOWED_TAGS, ARCHIVE_THEMES, IMAGES, MAX_POST_TAGS, SITE_SERIES } from '../../config/site';

const root = process.cwd();
const blogDir = join(root, 'src', 'content', 'blog');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

interface Post {
  rel: string;
  folder: string | undefined;
  category: string | undefined;
  tags: string[] | undefined;
  body: string;
}

function readPosts(): Post[] {
  return walk(blogDir)
    .filter((p) => /\.mdx?$/.test(p))
    .map((p) => {
      const src = readFileSync(p, 'utf8');
      const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
      const tagLine = fm.match(/^tags:\s*\[(.*)\]\s*$/m)?.[1];
      const rel = relative(blogDir, p).split(sep).join('/');
      return {
        rel,
        folder: rel.includes('/') ? rel.split('/')[0] : undefined,
        category: fm.match(/^category:\s*['"]([^'"]*)['"]/m)?.[1],
        tags: tagLine === undefined ? undefined : [...tagLine.matchAll(/['"]([^'"]*)['"]/g)].map((m) => m[1]),
        body: src,
      };
    });
}

const posts = readPosts();

/** Posts git ignores (private drafts) exist locally but never reach CI. */
function isGitIgnored(rel: string): boolean {
  try {
    execFileSync('git', ['check-ignore', '-q', join(blogDir, rel)], { cwd: root, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}
const publishedPosts = posts.filter((p) => !isGitIgnored(p.rel));
const allowed: readonly string[] = [...ALLOWED_TAGS.tech, ...ALLOWED_TAGS.topic];
const categories = ARCHIVE_THEMES.flatMap((t) => t.categories ?? []);

const SAMPLE_POSTS = [
  'chinese-interface',
  'code-blocks',
  'configuring-chapter',
  'customizing-the-design',
  'deploying',
  'draft-example',
  'getting-started',
  'images-and-covers',
  'math-and-tables',
  'using-mdx',
  'writing-long-form-posts',
];
const SAMPLE_TAGS = [
  'Astro', 'Markdown', 'CSS', 'TypeScript', 'Getting-Started', 'Code-Blocks', 'Math',
  'Images', 'Design-Tokens', 'CJK', 'i18n', 'Deployment', 'Drafts',
];
const SOURCE_TAGS = ['picoCTF', 'Dreamhack', 'hacker101', 'CyberDefenders'];
const TOPIC_TAGS = ['Web', 'Crypto', 'Reverse', 'Pwn', 'Forensics', 'Misc', 'AI'];
const RETIRED_TAGS = ['CTF Writeup', 'CTF', 'pwnable', 'Artificial Intelligence', 'Blue Team CTF', 'meta'];
const FOLDER_SOURCE: Record<string, string> = {
  picoCTF: 'picoCTF',
  dreamhack: 'Dreamhack',
  hacker101: 'hacker101',
  cyberdefenders: 'CyberDefenders',
};

/** ChallengeCard categories, normalised to topic tags. */
const CARD_CATEGORY: Record<string, string> = {
  web: 'Web',
  crypto: 'Crypto',
  rev: 'Reverse',
  reverse: 'Reverse',
  'reverse engineering': 'Reverse',
  pwn: 'Pwn',
  'binary exploitation': 'Pwn',
  forensics: 'Forensics',
  misc: 'Misc',
  general: 'Misc',
  'general skills': 'Misc',
  welcome: 'Misc',
  ppc: 'Misc',
  net: 'Misc',
  ai: 'AI',
};

function cardTopicCounts(body: string): Map<string, number> {
  const counts = new Map<string, number>();
  const cards = [...body.matchAll(/<ChallengeCard[\s\S]*?\/>/g)].map((m) => m[0]);
  for (const card of cards) {
    for (const m of card.matchAll(/category:\s*["']([^"']+)["']/g)) {
      const topic = CARD_CATEGORY[m[1].trim().toLowerCase()];
      if (topic) counts.set(topic, (counts.get(topic) ?? 0) + 1);
    }
  }
  return counts;
}

describe('sample posts removed', () => {
  it('none of the 11 theme sample posts remain', () => {
    const left = posts.filter((p) => SAMPLE_POSTS.includes(p.rel.replace(/\.mdx?$/, '')));
    expect(left.map((p) => p.rel)).toEqual([]);
  });

  it('all 77 migrated posts are still there', () => {
    expect(publishedPosts.length).toBe(77);
  });

  it('sample-only tags, categories and series are gone from the config', () => {
    expect(allowed.filter((t) => SAMPLE_TAGS.includes(t))).toEqual([]);
    expect(categories.filter((c) => ['Guides', 'Writing', 'Customization'].includes(c))).toEqual([]);
    expect(SITE_SERIES.filter((s) => s === 'Getting-Started')).toEqual([]);
  });
});

describe('tag taxonomy (all posts, including sub-folders)', () => {
  it('every post has a valid category', () => {
    const bad = posts.filter((p) => !p.category || !categories.includes(p.category)).map((p) => `${p.rel}: ${p.category}`);
    expect(bad).toEqual([]);
  });

  it('every post has a single-line tags array with 1 to MAX_POST_TAGS distinct tags', () => {
    const bad = posts.filter((p) => !p.tags || p.tags.length < 1 || p.tags.length > MAX_POST_TAGS || new Set(p.tags).size !== p.tags.length).map((p) => `${p.rel}: ${p.tags?.length}`);
    expect(bad).toEqual([]);
  });

  it('every tag is allowed, and no post uses a retired tag', () => {
    const bad = posts.flatMap((p) => (p.tags ?? []).filter((t) => !allowed.includes(t) || RETIRED_TAGS.includes(t)).map((t) => `${p.rel}: ${t}`));
    expect(bad).toEqual([]);
  });

  it('ALLOWED_TAGS has no retired tags and every allowed tag is used', () => {
    expect(allowed.filter((t) => RETIRED_TAGS.includes(t))).toEqual([]);
    const used = new Set(posts.flatMap((p) => p.tags ?? []));
    expect(allowed.filter((t) => !used.has(t))).toEqual([]);
  });

  it('source and topic tags are in ALLOWED_TAGS', () => {
    const used = new Set(posts.flatMap((p) => p.tags ?? []));
    const expected = [...SOURCE_TAGS, ...TOPIC_TAGS].filter((t) => used.has(t));
    expect(expected.filter((t) => !allowed.includes(t))).toEqual([]);
  });

  it('practice-platform posts start with their source tag and then use only topic tags', () => {
    const bad = posts
      .filter((p) => p.folder && FOLDER_SOURCE[p.folder])
      .filter((p) => {
        const tags = p.tags ?? [];
        return tags[0] !== FOLDER_SOURCE[p.folder!] || tags.slice(1).some((t) => !TOPIC_TAGS.includes(t));
      })
      .map((p) => `${p.rel}: ${JSON.stringify(p.tags)}`);
    expect(bad).toEqual([]);
  });

  it('the picoMini practice post keeps every topic it had on the old blog, most common first', () => {
    // Old tags: picoCTF, Misc, Forensics, Web, Crypto, Reverse, pwnable (now Pwn).
    const post = posts.find((p) => p.rel === 'picoCTF/picoMiniByCMUAfricaPractice.mdx');
    expect(post).toBeDefined();
    expect(post!.tags).toEqual(['picoCTF', 'Forensics', 'Web', 'Reverse', 'Pwn', 'Misc', 'Crypto']);
  });

  it('event writeups are tagged with their most common ChallengeCard topics (at least three when the card has them)', () => {
    const bad: string[] = [];
    for (const p of posts.filter((p) => !p.folder && /<ChallengeCard/.test(p.body))) {
      const counts = cardTopicCounts(p.body);
      if (counts.size === 0) continue;
      const tags = p.tags ?? [];
      const minLength = Math.min(3, counts.size);
      const notTopics = tags.filter((t) => !counts.has(t));
      const minChosen = Math.min(...tags.filter((t) => counts.has(t)).map((t) => counts.get(t)!));
      const maxUnchosen = Math.max(0, ...[...counts].filter(([t]) => !tags.includes(t)).map(([, n]) => n));
      if (notTopics.length || tags.length < minLength || minChosen < maxUnchosen) {
        bad.push(`${p.rel}: tags ${JSON.stringify(tags)} vs card ${JSON.stringify([...counts])}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('avatar', () => {
  it('uses the old blog avatar image', () => {
    const file = join(root, 'public', IMAGES.defaultAvatar.replace(/^\//, ''));
    expect(existsSync(file)).toBe(true);
    const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
    expect(hash).toBe('2b9f59869af3661587d053b921c481bb2f3329e11b058ff03d0ab56634590749');
  });
});
