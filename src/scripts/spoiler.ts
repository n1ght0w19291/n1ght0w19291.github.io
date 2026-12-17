const boundSpoilers = new WeakSet<HTMLElement>();

function reveal(element: HTMLElement): void {
  const revealed = element.hasAttribute('data-revealed');
  if (revealed) element.removeAttribute('data-revealed');
  else element.setAttribute('data-revealed', '');
  element.setAttribute('aria-pressed', String(!revealed));
}

export function initSpoilers(): void {
  document.querySelectorAll<HTMLElement>('.spoiler[data-spoiler]').forEach((spoiler) => {
    if (boundSpoilers.has(spoiler)) return;
    boundSpoilers.add(spoiler);

    spoiler.setAttribute('role', 'button');
    spoiler.setAttribute('tabindex', '0');
    spoiler.setAttribute('aria-pressed', 'false');
    if (spoiler.dataset.spoiler === 'block') {
      spoiler.setAttribute('aria-label', `Reveal ${spoiler.dataset.spoilerLabel || 'spoiler'}`);
    } else {
      spoiler.setAttribute('aria-label', 'Reveal spoiler');
    }

    spoiler.addEventListener('click', () => reveal(spoiler));
    spoiler.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      reveal(spoiler);
    });
  });
}
