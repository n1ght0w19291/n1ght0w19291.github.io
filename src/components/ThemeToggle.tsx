import { useEffect, useState } from 'react';
import { IoSunny, IoMoon } from 'react-icons/io5';
import { UI } from '../config/ui';

export default function ThemeToggle() {
  const [isMounted, setIsMounted] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (import.meta.env.SSR) {
      return undefined;
    }
    // Global set by the inline theme script in the layout
    return (window as any).__theme || 'light';
  });

  const toggleTheme = () => {
    const t = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', t); } catch { /* Storage may be disabled. */ }
    (window as any).__theme = t;
    setTheme(t);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted ? (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={UI.theme.toggle}
      className="flex h-11 w-11 items-center justify-center rounded-full text-fg transition-colors duration-fast hover:bg-bg-muted lg:h-10 lg:w-10"
    >
      {theme === 'light' ? (
        <IoSunny className="size-icon-sm" aria-hidden="true" />
      ) : (
        <IoMoon className="size-icon-sm" aria-hidden="true" />
      )}
    </button>
  ) : (
    <div className="h-11 w-11 lg:h-10 lg:w-10" />
  );
}
