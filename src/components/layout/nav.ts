/** Shared navigation and shell contract types. */
import { UI } from '../../config/ui';
import { THEME } from '../../config/theme';

export type NavKey = 'home' | 'posts' | 'category' | 'tags' | 'projects' | 'about';

/** Left rail visibility: from 1024px, from 1440px, or never. */
export type RailLeft = 'lg' | 'wide' | 'none';
/** Right column: home/list rail, article chapter TOC, or none. */
export type RailRight = 'rail' | 'toc' | 'none';

const NAV_LABELS: Record<NavKey, string> = {
  home: UI.nav.home,
  posts: UI.nav.posts,
  category: UI.nav.categories,
  tags: UI.nav.tags,
  projects: UI.nav.projects,
  about: UI.nav.about,
};

export const NAV_ITEMS: { key: NavKey; label: string; href: string }[] = THEME.nav.map(({ key, href }) => ({
  key,
  label: NAV_LABELS[key],
  href,
}));
