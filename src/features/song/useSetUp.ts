import { useCallback, useEffect, useRef, type RefObject } from 'react';

export interface SetUp {
  setUpRef: RefObject<HTMLDivElement>;
  /** Bring the set-up under the pinned row, and put focus in it. */
  goToSetUp: () => void;
  /** Whether you are using the set-up now, so the score must not scroll it away. */
  inSetUp: () => boolean;
}

/**
 * The player's set-up scrolls away with the page. This is the way back to it,
 * and what keeps it there: while it is on screen and was the last thing used,
 * a song that plays on does not pull the page back to its bar.
 */
export function useSetUp(): SetUp {
  const setUpRef = useRef<HTMLDivElement>(null);
  const lastUsed = useRef(false);

  useEffect(() => {
    const onUse = (e: Event) => {
      lastUsed.current = !!setUpRef.current?.contains(e.target as Node);
    };
    window.addEventListener('pointerdown', onUse, true);
    window.addEventListener('keydown', onUse, true);
    return () => {
      window.removeEventListener('pointerdown', onUse, true);
      window.removeEventListener('keydown', onUse, true);
    };
  }, []);

  const goToSetUp = useCallback(() => {
    const el = setUpRef.current;
    if (!el) return;
    lastUsed.current = true;
    el.focus({ preventScroll: true });
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  const inSetUp = useCallback(() => {
    const el = setUpRef.current;
    return lastUsed.current && !!el && el.getBoundingClientRect().bottom > 0;
  }, []);

  return { setUpRef, goToSetUp, inSetUp };
}
