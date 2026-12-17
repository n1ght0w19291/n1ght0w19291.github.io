import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from "@astrojs/react";
import remarkMath from "remark-math";
import rehypeMathjax from "rehype-mathjax"
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import remarkToc from 'remark-toc';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkGithubAlerts from 'remark-github-alerts';
import remarkCallouts from './src/plugins/remarkCallouts.ts';
import remarkInlineSpoiler from './src/plugins/remarkInlineSpoiler.ts';
import swup from '@swup/astro';

import ExpressiveCode from 'astro-expressive-code';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { pluginLanguageBadge } from './plugins/expressive-code/language-badge';
import rehypeWrapTables from './plugins/rehype/wrap-tables';
import rehypeKaomojiNowrap from './plugins/rehype/kaomoji-nowrap';
import { SITE_CONFIG } from './src/config/site';
import { UI } from './src/config/ui';
import { THEME } from './src/config/theme';

// https://astro.build/config
export default defineConfig({
  // On Vercel, use the production domain so a deployed demo does not point to the placeholder URL.
  site: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : SITE_CONFIG.url,
  build: {
    // A cached page must keep its layout even if a deploy replaced its hashed CSS.
    inlineStylesheets: 'always',
  },
  integrations: [swup({
    ...THEME.swup,
    containers: [...THEME.swup.containers],
  }), ExpressiveCode(
    {
      // Code blocks emit their own stylesheet outside Astro's CSS pipeline.
      emitExternalStylesheet: false,
      // light uses github-light, dark uses github-dark-default (same family, neutral grays)
      themes: [...THEME.code.themes],
      useDarkModeMediaQuery: false,
      // EC prefixes this with :root, so use class-only selectors (.dark is set on <html>)
      themeCssSelector: (theme) => (theme.type === 'dark' ? '.dark' : false),
      plugins: [
        pluginCollapsibleSections(),
        pluginLineNumbers(),
        pluginLanguageBadge(),
      ],
      defaultProps: {
        wrap: false,
        overridesByLang: {
          'shellsession': {
            showLineNumbers: false,
          },
        },
      },
      styleOverrides: {
        borderRadius: '12px',
        borderColor: 'transparent',
        codeBackground: 'var(--color-code-bg)',
        codeFontFamily: 'var(--font-mono)',
        codeFontSize: '0.84em',
        codeLineHeight: '1.75',
        frames: {
          editorBackground: 'var(--color-code-bg)',
          terminalBackground: 'var(--color-code-bg)',
          editorTabBarBackground: 'var(--color-code-header)',
          terminalTitlebarBackground: 'var(--color-code-header)',
          editorActiveTabBackground: 'transparent',
          editorActiveTabIndicatorTopColor: 'transparent',
          editorActiveTabIndicatorBottomColor: 'var(--color-accent)',
          editorTabBarBorderBottomColor: 'transparent',
          terminalTitlebarBorderBottomColor: 'transparent',
        },
        textMarkers: {
          delHue: 0,
          insHue: 180,
          markHue: 250
        }
      },
      frames: {
        showCopyToClipboardButton: true,
      }
    }
  ), mdx(), sitemap({ ...THEME.sitemap }), react()],
  vite: {
    plugins: [tailwindcss()],
    // Only the OG image renderer needs this native Node binary. Bundling it for
    // the browser aborts Vite's dev dependency optimization and stalls client imports.
    optimizeDeps: { exclude: ['@resvg/resvg-js'] },
    build: {
      // Vite 8 minifies CSS with Lightning CSS, which keeps only the last of
      // `-webkit-backdrop-filter` / `backdrop-filter`. esbuild keeps both.
      cssMinify: 'esbuild',
    },
  },
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      remarkPlugins: [
        remarkMath,
        remarkDirective,
        remarkCallouts,
        remarkInlineSpoiler,
        remarkGithubAlerts,
        remarkGfm,
        [remarkToc, { ...THEME.markdown.toc }],
      ],
      rehypePlugins: [
        rehypeWrapTables,
        rehypeKaomojiNowrap,
        rehypeSlug,
        [rehypeAutolinkHeadings, {
          behavior: 'append',
          properties: {
            class: 'heading-link',
            ariaLabel: UI.post.headingLink,
          },
        }],
        rehypeMathjax,
      ],
    }),
  },
  base: '',
  redirects: {
    ...THEME.redirects,
    '/posts/': '/archive/',
    '/posts/2/': '/archive/',
    '/posts/project/utaipei_portal/': '/projects/portal/',
    '/archives/': '/archive/',
    '/search/': '/',
    '/tags/': '/archive/tag/',
  },
});
