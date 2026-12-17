/** Migration task B: projects collection, list page and detail pages. Needs `pnpm build`. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hrefs, page, redirectTarget, root } from './helpers';

const projectsDir = join(root, 'src', 'content', 'projects');
const PROJECTS = ['carbon-diary', 'portal', 'utcssa-official-website'];

function projectTitle(slug: string): string {
  const dir = join(projectsDir, slug);
  const file = readdirSync(dir).find((f) => /\.mdx?$/.test(f) && statSync(join(dir, f)).isFile());
  if (!file) throw new Error(`no markdown file in ${dir}`);
  const fm = readFileSync(join(dir, file), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const title = fm.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1];
  if (!title) throw new Error(`no title in ${file}`);
  return title;
}

describe('projects', () => {
  it('content.config.ts registers a projects collection', () => {
    const cfg = readFileSync(join(root, 'src', 'content.config.ts'), 'utf8');
    expect(cfg).toMatch(/projects/);
    expect(cfg).toMatch(/src\/content\/projects/);
  });

  it('/projects/ lists every project as a card with an image, title and link', () => {
    const html = page('/projects/');
    expect(html).toBeDefined();
    const links = hrefs(html!);
    for (const slug of PROJECTS) {
      expect(links).toContain(`/projects/${slug}/`);
      expect(html).toContain(projectTitle(slug));
    }
    expect((html!.match(/<img\b/g) ?? []).length).toBeGreaterThanOrEqual(PROJECTS.length);
  });

  it.each(PROJECTS)('/projects/%s/ is a detail page with the project title as h1', (slug) => {
    const html = page(`/projects/${slug}/`);
    expect(html).toBeDefined();
    expect(html).not.toMatch(/http-equiv=["']?refresh/i);
    const h1 = html!.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '').trim();
    expect(h1).toBe(projectTitle(slug));
    expect(html!.match(/<h1\b/g)).toHaveLength(1);
    const article = html!.split('<article ')[1].split('</article>')[0];
    expect(hrefs(article)).not.toContain('/projects/' + slug + '/');
    expect(article.split('article-prose')[1]).not.toContain('>' + h1 + '<');
  });

  it('links Carbon Diary to Portal and redirects the old Portal URL', () => {
    expect(hrefs(page('/projects/carbon-diary/')!)).toContain('/projects/portal/');
    expect(redirectTarget(page('/posts/project/utaipei_portal/')!)).toBe('/projects/portal/');
  });

  it('the site navigation links to /projects/', () => {
    expect(hrefs(page('/')!)).toContain('/projects/');
  });
});
