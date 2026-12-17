/**
 * 404 page behaviour (pages/404.astro): show the requested path and wire "Search posts"
 * to the search dialog's Ctrl/Cmd+K shortcut.
 * Lives in the client entry rather than the page: swup does not run a page's own scripts
 * when it swaps in the 404 content, so a page-level script would miss swup visits.
 * Safe to call on every page view; the button is bound once.
 */
export function initNotFound(): void {
  const code = document.querySelector<HTMLElement>('[data-nf-path]');
  if (!code) return;

  let path = location.pathname;
  try {
    path = decodeURI(path);
  } catch {
    /* keep the raw path */
  }
  code.textContent = path;
  code.closest('.nf-path')?.classList.remove('hidden');

  const search = document.querySelector<HTMLElement>('[data-nf-search]');
  if (search && !search.hasAttribute('data-nf-bound')) {
    search.setAttribute('data-nf-bound', '');
    search.addEventListener('click', () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true, bubbles: true }));
    });
  }
}
