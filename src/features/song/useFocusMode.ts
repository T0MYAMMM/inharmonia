import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

export interface FocusMode {
  focused: boolean;
  setFocused: (on: boolean) => void;
  /** What just happened, for a screen reader; empty until Focus is used. */
  said: string;
}

/**
 * Focus: the score, the pinned row and the keyboard, and nothing else. The
 * site's header and footer and the page's title are outside the player, so a
 * mark on the root element hides them (Layout.module.css, page.module.css).
 * It ends with its button, with Escape, and with the player.
 */
export function useFocusMode(): FocusMode {
  const [focused, setState] = useState(false);
  const [said, setSaid] = useState('');

  const setFocused = useCallback((on: boolean) => {
    setState(on);
    setSaid(on ? 'Focus is on. Press Escape to leave it.' : 'Focus is off.');
  }, []);

  useLayoutEffect(() => {
    if (!focused) return;
    document.documentElement.dataset.focusMode = '';
    return () => {
      delete document.documentElement.dataset.focusMode;
    };
  }, [focused]);

  useEffect(() => {
    if (!focused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // Escape closes what is on top first: an open popover, or full screen.
      if (document.querySelector('[data-immersive], [aria-expanded="true"]')) return;
      setFocused(false);
    };
    // Before the popover's own listener, which closes it.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [focused, setFocused]);

  return { focused, setFocused, said };
}
