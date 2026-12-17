/** Theme options for markdown rendering and its generated table of contents. */
export const THEME = {
  /** Markdown processor settings. */
  markdown: {
    /** Table of contents heading and maximum heading depth. */
    toc: { heading: 'Table of Contents', maxDepth: 3 },
  },
  /** Syntax highlighting options. */
  code: {
    /** Light and dark Expressive Code themes. */
    themes: ['github-light', 'github-dark-default'],
  },
  /** Sitemap entry defaults. */
  sitemap: {
    /** Frequency hint for crawlers. */
    changefreq: 'weekly',
    /** Sitemap priority assigned to each entry. */
    priority: 0.7,
    /** Maximum sitemap entries. */
    entryLimit: 10000,
  },
  /** Legacy URL redirects. */
  redirects: {
    '/1/': '/',
  },
  /** Swup page transition options. */
  swup: {
    theme: false,
    animationClass: 'transition-swup-',
    containers: ['#swup-header', '#swup-shell'],
    smoothScrolling: false,
    cache: true,
    preload: true,
    accessibility: true,
    updateHead: true,
    updateBodyClass: false,
    globalInstance: true,
  },
  /** Primary navigation links and their UI label keys. */
  nav: [
    { key: 'home', href: '/' },
    { key: 'posts', href: '/archive/' },
    { key: 'category', href: '/archive/category/' },
    { key: 'tags', href: '/archive/tag/' },
    { key: 'projects', href: '/projects/' },
    { key: 'about', href: '/about/' },
  ],
  /** Post list and reading time defaults. */
  posts: {
    /** Number of related posts shown on an article. */
    relatedCount: 3,
    /** Number of random posts shown in the rail. */
    randomCount: 3,
    /** Number of recent posts shown before a search query. */
    searchRecentCount: 5,
    /** Estimated reading speed in words per minute. */
    readingWpm: 250,
  },
} as const;
