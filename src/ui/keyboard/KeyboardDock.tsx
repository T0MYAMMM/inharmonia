import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  BASE_MIDI,
  computerKeyMap,
  HIDE_KEYS_KEY,
  isTypingTarget,
  OCTAVE_KEYS,
} from '@/core/input';
import { armAudio, audio, lights, notes } from '@/app/services';
import { useComputerKeys } from '@/app/hooks';
import { useSettings } from '@/state/settings';
import { AudioNotice } from '../AudioNotice';
import { Button } from '../Button';
import { Keyboard } from './Keyboard';
import { DOCK_RANGE, keyName } from './layout';
import { InputStatus } from './InputStatus';
import styles from './KeyboardDock.module.css';

export interface KeyboardDockProps {
  focus?: [number, number];
  low?: number;
  high?: number;
  /** Extra legend items, e.g. a target swatch. */
  extra?: ReactNode;
  /** The words of practice: what to play, or what just happened, where the keys are. */
  feedback?: string;
  /** How to move into the next chord. Empty keeps its line on a narrow screen, so the dock holds still. */
  hint?: string;
  /**
   * The player's primary action, moved here while its own button is out of
   * reach (a phone, scrolled to the bar being played). Never shown in Full Screen,
   * which has its own controls.
   */
  action?: { label: string; onClick: () => void };
  /** What the sound is doing, in the legend. Off where the page says it itself (the Keyboard page). */
  notice?: boolean;
  showTarget?: boolean;
  /** The keys are what the page is for (the Keyboard page, the Studio): they can't be hidden here. */
  keepKeys?: boolean;
  /** Falling-note layer above the same sticky interactive keyboard. */
  roll?: ReactNode;
  /** Full Screen: one row above the SAME scroll-aligned playable piano, and two sides you can open. */
  fullScreenControls?: { row: ReactNode; left: ReactNode; right: ReactNode; sidesOpen: boolean };
}

export function KeyboardDock({
  focus,
  low = DOCK_RANGE[0],
  high = DOCK_RANGE[1],
  extra,
  feedback,
  hint,
  action,
  notice = true,
  showTarget = false,
  keepKeys = false,
  roll,
  fullScreenControls,
}: KeyboardDockProps) {
  // Every room with a keyboard plays: the first gesture here starts audio.
  useEffect(() => armAudio(), []);
  const shift = useComputerKeys();
  const showHints = useSettings((s) => s.showKeyHints);
  const showKeys = useSettings((s) => s.showKeys);
  const set = useSettings((s) => s.set);
  // Falling notes land on the keys, so the keys stay with the roll whatever was chosen, as they do
  // where they are the point of the page. The choice is kept, and is back with the next view.
  const canHide = !roll && !keepKeys;
  const keysShown = showKeys || !canHide;
  // What the toggle just did, for a screen reader; empty until it is used.
  const [keysSaid, setKeysSaid] = useState('');
  const base = BASE_MIDI + 12 * shift;
  const keyMap = computerKeyMap(shift);
  const first = keyMap[0]!;
  const last = keyMap.at(-1)!;
  const dockRef = useRef<HTMLElement>(null);
  const [screenMode, setScreenMode] = useState<'normal' | 'native' | 'fallback'>('normal');
  const fullScreen = screenMode !== 'normal';
  const sides = fullScreen && fullScreenControls?.sidesOpen ? fullScreenControls : null;

  const toggleKeys = useCallback(() => {
    const next = !useSettings.getState().showKeys;
    set({ showKeys: next });
    setKeysSaid(next ? 'Keys shown.' : 'Keys hidden.');
  }, [set]);

  useEffect(() => {
    if (!canHide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== HIDE_KEYS_KEY.code || e.repeat || e.defaultPrevented) return;
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      e.preventDefault();
      toggleKeys();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canHide, toggleKeys]);

  // Escape or the browser's own fullscreen exit must restore the floating dock.
  useEffect(() => {
    const sync = () =>
      setScreenMode((current) =>
        document.fullscreenElement === dockRef.current
          ? 'native'
          : current === 'native'
            ? 'normal'
            : current,
      );
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  // Browsers that disallow the Fullscreen API (notably some mobile browsers)
  // still get an immersive viewport-filling overlay, with Escape to exit.
  useEffect(() => {
    if (screenMode !== 'fallback') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setScreenMode('normal');
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [screenMode]);

  // Switching away from Falling Notes must never strand the user fullscreen.
  // Update local state on the asynchronous exit completion, not inside the effect.
  useEffect(() => {
    if (roll || screenMode === 'normal') return;
    const exit =
      document.fullscreenElement === dockRef.current
        ? document.exitFullscreen()
        : Promise.resolve();
    let mounted = true;
    void exit.then(
      () => {
        if (mounted) setScreenMode('normal');
      },
      () => {
        if (mounted) setScreenMode('normal');
      },
    );
    return () => {
      mounted = false;
    };
  }, [roll, screenMode]);

  useEffect(() => {
    const dock = dockRef.current;
    return () => {
      if (document.fullscreenElement === dock) {
        void document.exitFullscreen?.().catch(() => undefined);
      }
    };
  }, []);

  const toggleFullScreen = () => {
    const dock = dockRef.current;
    if (!dock) return;
    if (fullScreen) {
      if (document.fullscreenElement === dock) {
        void document.exitFullscreen().then(
          () => setScreenMode('normal'),
          () => setScreenMode('normal'),
        );
      } else {
        setScreenMode('normal');
      }
      return;
    }
    if (!dock.requestFullscreen) {
      setScreenMode('fallback');
      return;
    }
    try {
      void dock.requestFullscreen().then(
        () => setScreenMode('native'),
        () => setScreenMode('fallback'),
      );
    } catch {
      setScreenMode('fallback');
    }
  };

  return (
    <aside
      ref={dockRef}
      className={styles.dock}
      aria-label="Keyboard"
      data-dock
      data-falling={roll ? 'true' : undefined}
      data-keys={keysShown ? undefined : 'hidden'}
      data-immersive={fullScreen ? 'true' : undefined}
    >
      <div className={styles.inner}>
        <div className={styles.legend}>
          <span className={styles.swatch} style={{ '--c': 'var(--amber)' } as CSSProperties}>
            {showTarget ? 'Right hand, target' : 'Right hand'}
          </span>
          <span className={styles.swatch} style={{ '--c': 'var(--dusk)' } as CSSProperties}>
            Left hand
          </span>
          {extra}
          {feedback ? (
            <span className={styles.feedback} data-testid="dock-feedback">
              {feedback}
            </span>
          ) : null}
          {hint !== undefined ? (
            <span className={styles.hint} data-testid="voicing-hint">
              {hint}
            </span>
          ) : null}
          {notice ? <AudioNotice /> : null}
          <span className={styles.legendEnd}>
            {roll ? (
              <button
                className={styles.fullScreenButton}
                type="button"
                data-testid="falling-fullscreen"
                aria-pressed={fullScreen}
                onClick={toggleFullScreen}
              >
                {fullScreen ? 'Exit full screen' : 'Full screen'}
              </button>
            ) : canHide ? (
              <button
                className={styles.keysButton}
                type="button"
                data-testid="toggle-keys"
                onClick={toggleKeys}
              >
                {keysShown ? 'Hide keys' : 'Show keys'}
              </button>
            ) : null}
            {action && !fullScreen ? (
              <Button
                variant="primary"
                size="small"
                onClick={action.onClick}
                data-testid="dock-action"
              >
                {action.label}
              </Button>
            ) : null}
            <InputStatus octaveShift={shift} canHideKeys={canHide} keysHidden={!keysShown} />
            <span className={styles.keysHint} data-testid="keys-range">
              Keys {first.label} to {last.label} play {keyName(first.midi)} to {keyName(last.midi)},{' '}
              {OCTAVE_KEYS.down.label} and {OCTAVE_KEYS.up.label} shift octave
            </span>
          </span>
          <span className="visually-hidden" aria-live="polite" data-testid="keys-said">
            {keysSaid}
          </span>
        </div>
        {fullScreen && fullScreenControls ? (
          <div data-testid="fullscreen-row">{fullScreenControls.row}</div>
        ) : null}
        <div className={styles.immersiveWorkspace} data-sides={sides ? 'open' : undefined}>
          {sides ? (
            <aside
              className={styles.immersiveControls}
              aria-label="Playback settings"
              data-testid="falling-panel-left"
            >
              {sides.left}
            </aside>
          ) : null}
          {keysShown ? (
            <Keyboard
              low={low}
              high={high}
              roll={roll}
              stream={notes}
              lights={lights}
              octaveShift={shift}
              showHints={showHints}
              focus={focus ?? [base, base + 17]}
              onGesture={() => void audio.unlock()}
            />
          ) : null}
          {sides ? (
            <aside
              className={styles.immersiveControls}
              aria-label="Arrangement and hands"
              data-testid="falling-panel-right"
            >
              {sides.right}
            </aside>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
