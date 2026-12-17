let activeController: AbortController | undefined;

/** Bind the current page's floating control; aborting keeps Swup visits single-bound. */
export function initBackToTop(): void {
  activeController?.abort();
  activeController = new AbortController();
  const { signal } = activeController;
  const container = document.querySelector<HTMLElement>('[data-back-to-top-container]');
  const button = document.querySelector<HTMLButtonElement>('[data-back-to-top]');
  if (!container || !button) return;

  let shown = false;
  let pendingFrame = false;

  const update = () => {
    pendingFrame = false;
    const shouldShow = window.scrollY > 160;
    if (shouldShow === shown) return;
    shown = shouldShow;
    container.classList.toggle('translate-y-0', shown);
    container.classList.toggle('translate-y-2', !shown);
    container.classList.toggle('opacity-100', shown);
    container.classList.toggle('opacity-0', !shown);
    container.classList.toggle('pointer-events-none', !shown);
    container.setAttribute('aria-hidden', String(!shown));
    button.tabIndex = shown ? 0 : -1;
  };

  const onScroll = () => {
    if (pendingFrame) return;
    pendingFrame = true;
    window.requestAnimationFrame(update);
  };

  button.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, { signal });
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  window.addEventListener('resize', onScroll, { passive: true, signal });
  update();
}
