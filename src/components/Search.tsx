import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IoSearch } from 'react-icons/io5';
import '../styles/search.css';
import { UI } from '../config/ui';
import type { toSearchData } from '../lib/posts-core';

/**
 * Header search: trigger buttons (pill from 1024px, icon below) and a glass command palette.
 * Instant filtering over title, description, category and tags; ↑↓ to move, Enter to open,
 * Esc to close; Cmd/Ctrl+K opens it from anywhere. Styles: styles/search.css.
 */
type SearchPost = ReturnType<typeof toSearchData>[number];

// Swup replaces the header on each visit. Share one request across those mounts.
let indexRequest: Promise<SearchPost[]> | undefined;
function loadPosts() {
  indexRequest ??= fetch('/search-index.json')
    .then(async (response) => {
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid search index');
      return data as SearchPost[];
    })
    .catch((error) => {
      indexRequest = undefined;
      throw error;
    });
  return indexRequest;
}

const CLOSE_MS = 150;

const urlOf = (post: SearchPost) => `/post/${post.slug}/`;

/** Wraps case-insensitive matches of `query` in <mark>. */
function highlight(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: ReactNode[] = [];
  let from = 0;
  let at = lower.indexOf(needle);
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(<mark key={at}>{text.slice(at, at + q.length)}</mark>);
    from = at + q.length;
    at = lower.indexOf(needle, from);
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts;
}

/** Title matches first, then tags and category, then description. */
function rank(posts: SearchPost[], query: string): SearchPost[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const score = (p: SearchPost) => {
    if (p.title.toLowerCase().includes(q)) return 3;
    if (p.tags.some((t) => t.toLowerCase().includes(q)) || p.category.toLowerCase().includes(q)) return 2;
    if (p.description?.toLowerCase().includes(q)) return 1;
    return 0;
  };
  return posts
    .map((p) => ({ p, s: score(p) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((r) => r.p);
}

export default function Search({ recentCount }: { recentCount: number }) {
  const [posts, setPosts] = useState<SearchPost[]>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState('⌘K');
  const lastTrigger = useRef<HTMLElement | null>(null);
  const closeTimer = useRef(0);
  const isOpen = useRef(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut('Ctrl K');
    return () => window.clearTimeout(closeTimer.current);
  }, []);

  const items = useMemo(() => {
    if (!posts) return [];
    return query.trim() ? rank(posts, query) : posts.slice(0, recentCount);
  }, [posts, query, recentCount]);

  const requestPosts = useCallback(() => {
    setLoadFailed(false);
    loadPosts().then(setPosts, () => setLoadFailed(true));
  }, []);

  const openSearch = useCallback(() => {
    // A close still finishing must not shut the palette that is opening now.
    window.clearTimeout(closeTimer.current);
    if (isOpen.current) {
      // Already open (e.g. Cmd/Ctrl+K again): keep where focus should return, refocus the field.
      setClosing(false);
      inputRef.current?.focus();
      return;
    }
    isOpen.current = true;
    if (!dialogRef.current) lastTrigger.current = document.activeElement as HTMLElement | null;
    if (!posts) requestPosts();
    inputRef.current?.focus();
    setClosing(false);
    setOpen(true);
  }, [posts, requestPosts]);

  const closeSearch = useCallback(() => {
    isOpen.current = false;
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      dialogRef.current?.close();
      setOpen(false);
      setClosing(false);
      setQuery('');
      setActive(0);
      lastTrigger.current?.focus();
    }, CLOSE_MS);
  }, []);

  const go = useCallback(
    (post: SearchPost | undefined) => {
      if (!post) return;
      const url = urlOf(post);
      const swup = (window as unknown as { swup?: { navigate: (u: string) => void } }).swup;
      closeSearch();
      if (swup) swup.navigate(url);
      else window.location.href = url;
    },
    [closeSearch],
  );

  // Cmd/Ctrl + K opens search from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openSearch]);

  // Lock page scroll while open
  useEffect(() => {
    if (!open) return;
    dialogRef.current?.showModal();
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Keep the active option in range and in view
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, items]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Tab') {
      const controls = [...e.currentTarget.querySelectorAll<HTMLElement>('input, button, a[href]')]
        .filter((el) => el.getClientRects().length);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (e.target === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      inputRef.current?.focus();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (items.length ? (i + step + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && e.target === inputRef.current) {
      e.preventDefault();
      go(items[active]);
    }
  };

  const optionId = (i: number) => `search-option-${i}`;
  const hasQuery = query.trim().length > 0;

  const dialog =
    open
      ? createPortal(
          <dialog
            ref={dialogRef}
            aria-label={UI.search.open}
            onKeyDown={onKeyDown}
            onCancel={(e) => { e.preventDefault(); closeSearch(); }}
            className={`search-scrim${closing ? ' closing' : ''}`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeSearch();
            }}
          >
            <div className="search-panel">
              <div className="search-field">
                <IoSearch className="h-5 w-5 shrink-0 text-fg-muted" aria-hidden="true" />
                <input
                  ref={inputRef}
                  aria-label={UI.search.open}
                  type="search"
                  placeholder={UI.search.placeholder}
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                  role="combobox"
                  aria-expanded={items.length > 0}
                  aria-controls={items.length ? 'search-listbox' : undefined}
                  aria-activedescendant={items.length ? optionId(active) : undefined}
                  aria-autocomplete="list"
                  autoComplete="off"
                  spellCheck={false}
                />
                <span className="search-kbd" aria-hidden="true">
                  esc
                </span>
                <button type="button" className="search-close" onClick={closeSearch}>
                  {UI.search.cancel}
                </button>
              </div>

              <div className="search-body" ref={listRef}>
                {loadFailed ? (
                  <p className="search-empty" role="alert">
                    {UI.search.loadError}{' '}
                    <button type="button" className="text-accent underline" onClick={() => {
                      inputRef.current?.focus();
                      requestPosts();
                    }}>{UI.search.retry}</button>
                  </p>
                ) : !posts ? (
                  <p className="search-empty" role="status">{UI.search.loading}</p>
                ) : hasQuery && items.length === 0 ? (
                  <p className="search-empty">
                    {UI.search.noResults(query.trim())}
                  </p>
                ) : (
                  <>
                    <p className="search-section" id="search-listbox-label">
                      {hasQuery ? UI.search.results(items.length) : UI.search.recent}
                    </p>
                    <div id="search-listbox" role="listbox" aria-labelledby="search-listbox-label">
                      {items.map((post, i) => (
                        <a
                          key={post.slug}
                          id={optionId(i)}
                          href={urlOf(post)}
                          role="option"
                          aria-selected={i === active}
                          className="search-option"
                          style={{ '--i': Math.min(i, 8) } as CSSProperties}
                          onFocus={() => setActive(i)}
                          onMouseMove={() => {
                            if (document.activeElement === inputRef.current && i !== active) setActive(i);
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            go(post);
                          }}
                        >
                          <div className="search-option-title">{highlight(post.title, query)}</div>
                          <div className="search-option-meta">
                            {highlight(post.category, query)} · {post.date}
                            {post.tags.length > 0 && (
                              <> · {highlight(post.tags.slice(0, 3).map((t) => `#${t}`).join(' '), query)}</>
                            )}
                          </div>
                          {post.description && <div className="search-option-desc">{highlight(post.description, query)}</div>}
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="search-foot" aria-hidden="true">
                <span>
                  <kbd className="search-kbd">↑</kbd>
                  <kbd className="search-kbd">↓</kbd>
                  {UI.search.select}
                </span>
                <span>
                  <kbd className="search-kbd">↵</kbd>
                  {UI.search.openKey}
                </span>
                <span>
                  <kbd className="search-kbd">esc</kbd>
                  {UI.search.close}
                </span>
                {posts && <span className="count">{UI.search.total(posts.length)}</span>}
              </div>
            </div>
          </dialog>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-haspopup="dialog"
        className="hidden lg:flex h-control min-w-[200px] items-center gap-2 rounded-full bg-bg-muted px-3 text-sm text-fg-muted transition-colors duration-fast hover:text-fg"
      >
        <IoSearch className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{UI.search.open}</span>
        <span className="ml-auto text-xs" aria-hidden="true">
          {shortcut}
        </span>
      </button>
      <button
        type="button"
        onClick={openSearch}
        aria-label={UI.search.open}
        aria-haspopup="dialog"
        className="flex lg:hidden h-11 w-11 items-center justify-center rounded-full text-fg transition-colors duration-fast hover:bg-bg-muted"
      >
        <IoSearch className="size-icon-sm" aria-hidden="true" />
      </button>
      {dialog}
    </>
  );
}
