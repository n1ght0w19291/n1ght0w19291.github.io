const boundSpoilers = new WeakSet<HTMLElement>();

/** Controls inside a block spoiler (links, Expressive Code copy buttons, form fields). */
const INTERACTIVE = 'a, button, input, select, textarea, summary, [contenteditable]';

function interactiveTarget(spoiler: HTMLElement, target: EventTarget | null): boolean {
  if (!(target instanceof Element) || target === spoiler) return false;
  const control = target.closest(INTERACTIVE);
  return control !== null && spoiler.contains(control);
}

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

    // Capture phase: a hidden spoiler must stop the event before it reaches an inner
    // control's own listeners (e.g. the Expressive Code copy button), not just its default action.
    spoiler.addEventListener(
      'click',
      (event: MouseEvent) => {
        const revealed = spoiler.hasAttribute('data-revealed');
        if (interactiveTarget(spoiler, event.target)) {
          // Once open, inner controls work normally; while hidden, the first click only reveals.
          if (revealed) return;
          event.preventDefault();
          event.stopPropagation();
        } else if (revealed && !window.getSelection()?.isCollapsed) {
          // Finishing a text selection inside an open spoiler must not close it.
          return;
        }
        reveal(spoiler);
      },
      { capture: true },
    );
    spoiler.addEventListener(
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        if (event.target !== spoiler) {
          // Once open, keys on focusable children (e.g. Enter on a link) are left alone.
          // While hidden, they only reveal, so a link or copy button cannot be used unseen.
          if (spoiler.hasAttribute('data-revealed')) return;
          event.stopPropagation();
        }
        event.preventDefault();
        reveal(spoiler);
      },
      { capture: true },
    );
  });
}
