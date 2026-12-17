# n1ght0w1's Blog

[![Deploy](https://img.shields.io/github/actions/workflow/status/n1ght0w19291/new-astro-blog/deploy.yml?branch=main&style=flat-square&label=deploy)](https://github.com/n1ght0w19291/new-astro-blog/actions/workflows/deploy.yml)
![Astro](https://img.shields.io/badge/Astro-7-ff5d01?style=flat-square&logo=astro&logoColor=white)
![Node.js](https://img.shields.io/badge/node-%E2%89%A526-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-workspace-f69220?style=flat-square&logo=pnpm&logoColor=white)
[![License](https://img.shields.io/badge/license-MIT-0066cc?style=flat-square)](./LICENSE)

> [n1ght0w19291.github.io](https://n1ght0w19291.github.io) 的原始碼。用 [Astro](https://astro.build) 打造的個人部落格，記錄 CTF writeup、資安學習筆記與軟體專案。

[English](./README.md)

---

## 目錄

- [功能](#功能)
- [技術棧](#技術棧)
- [快速開始](#快速開始)
- [專案結構](#專案結構)
- [撰寫文章](#撰寫文章)
- [環境變數](#環境變數)
- [部署](#部署)
- [致謝與授權](#致謝與授權)

---

## 功能

- **文章與 writeup**：Markdown / MDX 文章，分為 *Competitions*、*Practice*、*Notes* 三類；picoCTF、Dreamhack、CyberDefenders 等子題 writeup 可掛在母文章底下
- **專案**：`/projects` 專區，每個專案有自己的封面與 OG 圖
- **歸檔**：`/archive` 提供年度主題圖表、時間軸，以及分類／標籤瀏覽
- **搜尋**：build 時產生 JSON 索引的全文搜尋，<kbd>⌘</kbd>／<kbd>Ctrl</kbd> + <kbd>K</kbd> 開啟
- **閱讀體驗**：編號章節、固定目錄與閱讀進度、亮暗色模式、swup 換頁動畫
- **寫作輔助**：Expressive Code 程式碼區塊、MathJax、GitHub 風格提示框、callout、行內 spoiler，以及 `ChallengeCard`、`ResponsiveImage` 等 MDX 元件
- **OG 分享圖**：以 Satori 為每篇文章與每個專案動態產生
- **About 頁**：學歷、經歷、證照與技能，資料來自 `src/data/about/`
- **RSS、sitemap 與 `robots.txt`**

---

## 技術棧

| 類別 | 技術 |
| --- | --- |
| 框架 | Astro 7（靜態輸出）+ React islands |
| 主題 | [Chapter](https://github.com/AndyWang505/astro-theme-chapter)（客製化） |
| 語言 | TypeScript |
| 樣式 | Tailwind CSS 4、以 CSS 變數定義的 design tokens |
| 內容 | Markdown、MDX、remark / rehype plugins |
| 程式碼區塊 | Expressive Code |
| OG 圖 | Satori + resvg |
| 測試 | Vitest |
| 部署 | GitHub Actions → GitHub Pages |

---

## 快速開始

### 環境需求

- Node.js 26 以上
- pnpm

### 安裝

```bash
git clone https://github.com/n1ght0w19291/new-astro-blog.git
cd new-astro-blog
pnpm install
cp .env.example .env   # 選用，見「環境變數」
```

### 指令

| 指令 | 說明 |
| --- | --- |
| `pnpm dev` | 在 `localhost:4321` 啟動開發伺服器（會顯示草稿） |
| `pnpm build` | 產生字型子集、型別檢查，並 build 到 `dist/` |
| `pnpm preview` | 在本機預覽 build 結果 |
| `pnpm test` | 執行單元測試（內容、分類標籤、design tokens、樣式規則） |
| `pnpm test:dist` | 測試 `dist/` 中的 build 結果（需先 `pnpm build`） |
| `pnpm fonts:subset` | 重新產生 OG 圖與標題使用的子集字型 |

---

## 專案結構

```text
├── plugins/                 Expressive Code 與 rehype plugins
├── public/                  頭像、預設 OG 圖、文章圖片
├── scripts/                 字型子集化
├── src/
│   ├── components/          版面、側欄、文章、about、專案、MDX 元件
│   ├── config/              site.ts、ui.ts、theme.ts、banner.ts、pagination.ts
│   ├── content/
│   │   ├── blog/            文章與 writeup
│   │   ├── projects/        專案頁
│   │   └── about.mdx        About 頁內文
│   ├── data/about/          學歷、經歷、證照、技能
│   ├── lib/                 文章工具函式與測試（__tests__/）
│   ├── pages/               路由、OG 圖、搜尋索引、RSS
│   ├── plugins/             remark callout 與行內 spoiler
│   └── styles/              全域樣式與 design tokens
└── astro.config.mjs
```

---

## 撰寫文章

文章放在 `src/content/blog/`，網址為 `/post/<slug>/`。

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

| 欄位 | 必填 | 說明 |
| --- | --- | --- |
| `title`、`description`、`pubDate` | 是 | |
| `category` | 是 | 須為 `site.ts` 中 `ARCHIVE_THEMES` 的其中一類 |
| `tags` | 是 | 須列在 `site.ts` 的 `ALLOWED_TAGS` 中 |
| `updatedDate`、`heroImage` | 否 | `heroImage` 為 `public/` 底下的路徑 |
| `parentPost` | 否 | 將 writeup 掛在母文章底下 |
| `references`、`furtherReading` | 否 | `{ title, url }` 清單，顯示於文末 |
| `lang` | 否 | 文章語言（與網站預設不同時） |
| `isDraft` | 否 | 設為 `true` 時只在 `pnpm dev` 顯示 |

遇到未登記的分類或標籤時 `pnpm test` 會失敗，避免打錯字產生多餘的標籤。

---

## 環境變數

皆為選填。

| 變數 | 預設值 | 說明 |
| --- | --- | --- |
| `PUBLIC_ENABLE_RSS` | `false` | 設為 `true`（小寫）才會產生 `/rss.xml` 並顯示訂閱連結 |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | — | Google Search Console 驗證碼 |

部署到 GitHub Pages 時，請設定為 **repository variables**（Settings → Secrets and variables → Actions → Variables）。

---

## 部署

每次 push 到 `main` 都會透過 [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) 測試、build 並部署到 GitHub Pages。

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

## 致謝與授權

主題基於 [AndyWang](https://github.com/AndyWang505) 的 [Chapter](https://github.com/AndyWang505/astro-theme-chapter)（MIT），由我（[n1ght0w1](https://github.com/n1ght0w19291)）進一步客製化。

- 程式碼：[MIT License](./LICENSE)
- 文章內容：[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
