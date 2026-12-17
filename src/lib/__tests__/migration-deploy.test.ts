/**
 * Migration task F: the GitHub Pages workflow only calls scripts that exist, and the
 * Google site verification tag is wired up.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const workflow = readFileSync(join(root, '.github', 'workflows', 'deploy.yml'), 'utf8');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
const baseHead = readFileSync(join(root, 'src', 'components', 'BaseHead.astro'), 'utf8');

describe('deploy workflow', () => {
  it('every pnpm script it runs exists in package.json', () => {
    const builtins = new Set(['install', 'i', 'exec', 'dlx', 'add', 'store']);
    const called = [...workflow.matchAll(/\bpnpm\s+(?:run\s+)?([\w:.-]+)/g)].map((m) => m[1]).filter((s) => !builtins.has(s));
    expect(called.length).toBeGreaterThan(0);
    expect(called.filter((s) => !(s in pkg.scripts))).toEqual([]);
  });

  it('has no Python font tooling steps', () => {
    expect(workflow).not.toMatch(/setup-python|requirements-fonts|pip install/);
  });

  it('still builds and deploys dist to GitHub Pages', () => {
    expect(workflow).toMatch(/pnpm\s+(?:run\s+)?build/);
    expect(workflow).toMatch(/actions\/upload-pages-artifact@[\w.]+[\s\S]*?path:\s*\.\/dist/);
    expect(workflow).toMatch(/actions\/deploy-pages@/);
  });

  it('no longer passes social link variables (they live in site.ts now)', () => {
    expect(workflow).not.toMatch(/PUBLIC_SOCIAL_/);
  });

  it('passes the Google verification variable to the build', () => {
    expect(workflow).toMatch(/PUBLIC_GOOGLE_SITE_VERIFICATION:\s*\$\{\{\s*vars\.PUBLIC_GOOGLE_SITE_VERIFICATION\s*\}\}/);
  });
});

describe('Google site verification', () => {
  it('BaseHead renders the meta tag from PUBLIC_GOOGLE_SITE_VERIFICATION only when it is set', () => {
    expect(baseHead).toMatch(/import\.meta\.env\.PUBLIC_GOOGLE_SITE_VERIFICATION/);
    expect(baseHead).toMatch(/name="google-site-verification"/);
    // Conditional rendering: the meta tag sits behind a truthiness check.
    expect(baseHead).toMatch(/\{\s*\w+\s*&&\s*\(?\s*<meta[^>]*google-site-verification/);
  });
});
