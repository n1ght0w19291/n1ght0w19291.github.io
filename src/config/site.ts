// Site configuration: edit this file to make the theme yours.
export const SITE_CONFIG = {
  title: "n1ght0w1's blog",
  description: 'CTF write-ups, cybersecurity notes, and software projects by n1ght0w1.',
  author: 'n1ght0w1',
  url: 'https://n1ght0w19291.github.io',
  /** RSS is opt-in. This module is also loaded outside Vite by astro.config.mjs. */
  rss: import.meta.env?.PUBLIC_ENABLE_RSS === 'true',
  /**
   * IANA time zone for post dates, e.g. 'America/New_York' or 'Asia/Taipei'. Leave undefined to use
   * UTC. An explicit zone takes precedence when you want dates displayed in a local time zone.
   */
  timeZone: 'Asia/Taipei' as string | undefined,
} as const;

// Default images (files in public/)
export const IMAGES = {
  /** Fallback social card for pages without a cover image. */
  defaultBlog: '/og-default.png',
  defaultAvatar: '/avatar.webp',
} as const;

// Legacy exports for backward compatibility
export const SITE_TITLE = SITE_CONFIG.title;
export const SITE_DESCRIPTION = SITE_CONFIG.description;
export const DEFAULT_BLOG_IMAGE = IMAGES.defaultBlog;
export const DEFAULT_AVATAR = IMAGES.defaultAvatar;

// Author block. Leave a link empty ('') to hide it.
export const AUTHOR = {
  name: 'n1ght0w1',
  role: 'Computer Science Student',
  bio: "Notes from CTFs, practice labs, and the projects I've worked on.",
  avatar: IMAGES.defaultAvatar,
  links: {
    github: 'https://github.com/n1ght0w19291',
    linkedin: 'https://www.linkedin.com/in/pin-chen-huang-906002362',
    x: '',
    email: 'mailto:n1ght0w19291@gmail.com',
    rss: '/rss.xml',
  },
} as const;

// Site footer.
export const FOOTER: {
  /** Name after the ©. */
  owner: string;
  /** First year of the site, shown as "2021–2026". Leave undefined to show only the current year. */
  startYear?: number;
  /** License for your posts, shown on the right. Set to null to hide it. */
  license: { name: string; url: string } | null;
  /** Show "Built with Astro & Chapter". */
  showCredit: boolean;
} = {
  owner: SITE_CONFIG.author,
  startYear: undefined,
  license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  showCredit: true,
};

/**
 * Archive overview: posts grouped into themes for the yearly chart. Each theme matches one of
 * the post categories, so every post lands in the theme named after its category.
 * Order is also the chart's colour slot order (keep it; it is part of the colour-blind safety).
 */
export const ARCHIVE_THEMES: readonly {
  name: string;
  tags?: readonly string[];
  categories?: readonly string[];
}[] = [
  // Writeups from CTF events.
  { name: 'Competitions', categories: ['Competitions'] },
  // Practice-platform challenges: picoCTF, Dreamhack, hacker101, CyberDefenders.
  { name: 'Practice', categories: ['Practice'] },
  { name: 'Notes', categories: ['Notes'] },
];

/** Tags treated as article series, in priority order. */
export const SITE_SERIES: readonly string[] = [];

/**
 * Most tags one post may carry. Every tag counts for the tag pages, tag cloud and related posts;
 * places with little room (archive rows, search results, share images, series lists) show only the first few,
 * so list a post's tags most important first.
 */
export const MAX_POST_TAGS = 8;

/** Every tag a post may use. Add a tag here before using it in a post; a test enforces this. */
export const ALLOWED_TAGS = {
  tech: [],
  topic: [
    'picoCTF',
    'Dreamhack',
    'hacker101',
    'CyberDefenders',
    'Web',
    'Crypto',
    'Reverse',
    'Pwn',
    'Forensics',
    'Misc',
    'AI',
    'Meta',
  ],
} as const;
