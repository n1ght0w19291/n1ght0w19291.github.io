/**
 * Client entry. Page-level features re-initialise after every swup page view.
 */
import { destroyPhotoSwipe, initPhotoSwipe } from './photoswipe';
import { initMobileMenu } from './mobile-menu';
import { initCategoryBar } from './category-bar';
import { initToc } from './toc';
import { initRailEnter } from './rail-enter';
import { initTagFilter } from './tag-filter';
import { initArchive } from './archive';
import { initRandomPosts } from './random-posts';
import { initSpoilers } from './spoiler';
import { initBackToTop } from './back-to-top';
import { initNotFound } from './not-found';

type SwupLike = {
  hooks: { before: (hook: string, handler: () => void) => void; on: (hook: string, handler: () => void) => void };
};

function initPage(): void {
  initMobileMenu();
  initCategoryBar();
  initToc();
  initTagFilter();
  initArchive();
  initSpoilers();
  initBackToTop();
  initNotFound();
  initPhotoSwipe();
}

initPage();
initRandomPosts();

const bindSwup = () => {
  const hooks = (window as unknown as { swup?: SwupLike }).swup?.hooks;
  if (!hooks) return;
  hooks.before('content:replace', destroyPhotoSwipe);
  hooks.on('page:view', initPage);
  hooks.on('page:view', () => initRandomPosts(true));
  initRailEnter(hooks);
};
if ((window as unknown as { swup?: SwupLike }).swup?.hooks) bindSwup();
else document.addEventListener('swup:enable', bindSwup, { once: true });
