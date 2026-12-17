# n1ght0w1's Blog

[![Deploy](https://img.shields.io/github/actions/workflow/status/n1ght0w19291/new-astro-blog/deploy.yml?branch=main&style=flat-square&label=deploy)](https://github.com/n1ght0w19291/new-astro-blog/actions/workflows/deploy.yml)
![Astro](https://img.shields.io/badge/Astro-7-ff5d01?style=flat-square&logo=astro&logoColor=white)
![Node.js](https://img.shields.io/badge/node-%E2%89%A526-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-workspace-f69220?style=flat-square&logo=pnpm&logoColor=white)
[![License](https://img.shields.io/badge/license-MIT-0066cc?style=flat-square)](./LICENSE)

> Source code of [n1ght0w19291.github.io](https://n1ght0w19291.github.io): CTF write-ups, cybersecurity notes and software projects, built with [Astro](https://astro.build).

[繁體中文](./README.zh-TW.md)

---

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Writing Posts](#writing-posts)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Credits & License](#credits--license)

---

## Features

- **Posts and write-ups**: Markdown / MDX posts grouped into *Competitions*, *Practice* and *Notes*, with nested write-ups (e.g. picoCTF, Dreamhack, CyberDefenders) linked to a parent post
- **Projects**: a `/projects` section for software projects, each with its own cover and OG image
- **Archive**: `/archive` with a yearly topic chart, timeline, and category / tag browsers
- **Search**: full-text search from a build-time JSON index, opened with <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd>
- **Reading**: numbered chapters with a sticky table of contents and reading progress, light / dark mode, swup page transitions
- **Writing extras**: Expressive Code blocks, MathJax, GitHub-style alerts, callouts, inline spoilers, and MDX components such as `ChallengeCard` and `ResponsiveImage`
- **OG images**: per-post and per-project social cards generated with Satori
- **About page**: education, experience, certifications and skills, driven by data files in `src/data/about/`
- **RSS, sitemap and `robots.txt`**

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Astro 7 (static output) + React islands |
| Theme | [Chapter](https://github.com/AndyWang505/astro-theme-chapter) (customized) |
| Language | TypeScript |
| Styling | Tailwind CSS 4, design tokens in CSS variables |
| Content | Markdown, MDX, remark / rehype plugins |
| Code blocks | Expressive Code |
| OG images | Satori + resvg |
| Testing | Vitest |
| Deployment | GitHub Actions → GitHub Pages |

---

## Getting Started

### Prerequisites

- Node.js 26 or later
- pnpm

### Installation

```bash
git clone https://github.com/n1ght0w19291/new-astro-blog.git
cd new-astro-blog
pnpm install
cp .env.example .env   # optional, see Environment Variables
```

### Commands

| Command | Action |
| --- | --- |
| `pnpm dev` | Start the dev server at `localhost:4321` (drafts are shown) |
| `pnpm build` | Subset fonts, type-check and build the site to `dist/` |
| `pnpm preview` | Serve the built site locally |
| `pnpm test` | Run unit tests (content, taxonomy, design tokens, styling rules) |
| `pnpm test:dist` | Test the built site in `dist/` (run `pnpm build` first) |
| `pnpm fonts:subset` | Regenerate the subset font used by OG images and headings |

---

## Project Structure

```text
├── plugins/                 Expressive Code and rehype plugins
├── public/                  avatar, default OG image, post images
├── scripts/                 font subsetting
├── src/
│   ├── components/          layout, rails, post, about, projects, MDX components
│   ├── config/              site.ts, ui.ts, theme.ts, banner.ts, pagination.ts
│   ├── content/
│   │   ├── blog/            posts and write-ups
│   │   ├── projects/        project pages
│   │   └── about.mdx        about page text
│   ├── data/about/          education, experience, certifications, skills
│   ├── lib/                 post helpers and tests (__tests__/)
│   ├── pages/               routes, OG images, search index, RSS
│   ├── plugins/             remark callouts and inline spoilers
│   └── styles/              global styles and design tokens
└── astro.config.mjs
```

---

## Writing Posts

Posts live in `src/content/blog/` and are served at `/post/<slug>/`.

```md
---
title: 'PicoCTF 2025'
description: 'picoCTF 2025 writeup'
pubDate: 2025-03-20
heroImage: '/images/blog/picoCTF/picoCTFlogo.png'
category: 'Competitions'
tags: ['Web', 'Crypto', 'Forensics']
---
```

| Field | Required | Notes |
| --- | --- | --- |
| `title`, `description`, `pubDate` | Yes | |
| `category` | Yes | One of the themes in `ARCHIVE_THEMES` (`site.ts`) |
| `tags` | Yes | Must be listed in `ALLOWED_TAGS` (`site.ts`) |
| `updatedDate`, `heroImage` | No | `heroImage` is a path under `public/` |
| `parentPost` | No | Nests a write-up under a parent post |
| `references`, `furtherReading` | No | Lists of `{ title, url }` shown after the post |
| `lang` | No | Post language, if different from the site default |
| `isDraft` | No | `true` shows the post in `pnpm dev` only |

`pnpm test` fails on unknown categories or tags, so a typo cannot create a one-off tag.

---

## Environment Variables

All variables are optional.

| Variable | Default | Description |
| --- | --- | --- |
| `PUBLIC_ENABLE_RSS` | `false` | Set to `true` (lowercase) to generate `/rss.xml` and show subscription links |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | — | Google Search Console verification token |

On GitHub Pages, set them as **repository variables** (Settings → Secrets and variables → Actions → Variables).

---

## Deployment

Every push to `main` builds, tests and deploys the site to GitHub Pages through [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

```mermaid
flowchart LR
    A[Push to main] --> B[pnpm install]
    B --> C[pnpm test]
    C --> D[pnpm build]
    D --> E[pnpm test:dist]
    E --> F[Upload dist/]
    F --> G[GitHub Pages]
```

---

## Credits & License

The theme is based on [Chapter](https://github.com/AndyWang505/astro-theme-chapter) by [AndyWang](https://github.com/AndyWang505) (MIT), and customized by me ([n1ght0w1](https://github.com/n1ght0w19291)).

- Code: [MIT License](./LICENSE)
- Posts: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
