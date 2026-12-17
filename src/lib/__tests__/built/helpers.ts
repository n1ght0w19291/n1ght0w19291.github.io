/** Helpers for tests that read the built site in dist/. Run `pnpm build` first. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const root = process.cwd();
export const dist = join(root, 'dist');

if (!existsSync(join(dist, 'index.html'))) {
  throw new Error('dist/ is missing: run `pnpm build` before `pnpm test:dist`.');
}

/** Path of the html file for a site path like "/post/x/" or "post/x/". */
export function htmlFile(sitePath: string): string {
  const clean = decodeURIComponent(sitePath).replace(/^\/+/, '').replace(/[?#].*$/, '');
  if (clean === '') return join(dist, 'index.html');
  if (clean.endsWith('.html')) return join(dist, clean);
  return join(dist, clean.replace(/\/?$/, '/'), 'index.html');
}

export function page(sitePath: string): string | undefined {
  const file = htmlFile(sitePath);
  return existsSync(file) ? readFileSync(file, 'utf8') : undefined;
}

/** Target path of a meta-refresh redirect page, or undefined for a normal page. */
export function redirectTarget(html: string): string | undefined {
  const m = html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]*content=["'][^"']*url=([^"']+)["']/i);
  return m ? toSitePath(m[1]) : undefined;
}

/** Strip scheme and host so absolute URLs from the site compare as paths. */
export function toSitePath(url: string): string {
  return url.replace(/^https?:\/\/[^/]+/, '').replace(/&amp;/g, '&');
}

export function metaContent(html: string, property: string): string | undefined {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]*content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${property}["']`, 'i');
  return html.match(re)?.[1] ?? html.match(re2)?.[1];
}

/** First element opened by `openTag` (e.g. '<nav aria-label="Breadcrumb"') up to its closing tag. */
export function section(html: string, openTagPattern: RegExp, tagName: string): string | undefined {
  const m = openTagPattern.exec(html);
  if (!m) return undefined;
  const end = html.indexOf(`</${tagName}>`, m.index);
  return end === -1 ? undefined : html.slice(m.index, end);
}

export function hrefs(fragment: string): string[] {
  return [...fragment.matchAll(/href=["']([^"']+)["']/g)].map((m) => toSitePath(m[1]));
}

export function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function fileExists(sitePath: string): boolean {
  return existsSync(join(dist, decodeURIComponent(sitePath).replace(/^\/+/, '')));
}

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
export function isPng(sitePath: string): boolean {
  const file = join(dist, decodeURIComponent(sitePath).replace(/^\/+/, ''));
  return existsSync(file) && readFileSync(file).subarray(0, 4).equals(PNG);
}
