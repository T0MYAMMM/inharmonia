import { useId, type ReactNode, type Ref } from 'react';
import { formatChord, type KeyContext, type NotationSystem } from '@/core/notation';
import { Button } from '@/ui/Button';
import { RangeInput } from '@/ui/RangeInput';
import type { SongController, SongSnapshot } from './SongController';
import styles from './SongPage.module.css';

export interface TransportRowProps {
  ctrl: SongController;
  snap: SongSnapshot;
  barCount: number;
  tempo: { min: number; max: number };
  keyContext: KeyContext;
  notation: NotationSystem;
  /** The buttons that start and stop, so the page can tell when they are out of reach. */
  buttonsRef?: Ref<HTMLSpanElement>;
  /** The copy inside Full screen: the page's own row is still there, under it. */
  fullScreen?: boolean;
  /** At the row's end: the ways to the rest of the controls. */
  children?: ReactNode;
}

/**
 * What a player needs while it plays, in one row: start and stop, where you
 * are, and the tempo. In Practice the player waits for you, so the same place
 * holds Hear it and Start over, and the count of hits takes the tempo's.
 */
export function TransportRow({
  ctrl,
  snap,
  barCount,
  tempo,
  keyContext,
  notation,
  buttonsRef,
  fullScreen = false,
  children,
}: TransportRowProps) {
  const tempoId = useId();
  const testId = (name: string) => (fullScreen ? `fullscreen-${name}` : name);
  const practice = snap.mode === 'practice';
  const playing = snap.transport === 'playing';
  return (
    <div className={styles.transport}>
      <span className={styles.group} ref={buttonsRef}>
        {practice ? (
          <>
            <Button variant="primary" onClick={() => ctrl.hearIt()}>
              Hear it
            </Button>
            <Button onClick={() => ctrl.startOver()}>Start over</Button>
          </>
        ) : (
          <>
            <Button variant="primary" onClick={() => ctrl.playPause()} data-testid={testId('play')}>
              {playing ? (snap.mode === 'playalong' ? 'Stop' : 'Pause') : 'Play'}
            </Button>
            <Button onClick={() => ctrl.restart()} data-testid={testId('restart')}>
              Restart
            </Button>
          </>
        )}
      </span>
      {practice ? (
        <span className={styles.counts} data-testid={testId('counts')}>
          {snap.hits} hit{snap.hits === 1 ? '' : 's'}, {snap.misses} miss
          {snap.misses === 1 ? '' : 'es'}
        </span>
      ) : (
        <span className={styles.tempo}>
          <label htmlFor={tempoId}>Tempo</label>
          <RangeInput
            id={tempoId}
            data-testid={testId('tempo')}
            min={tempo.min}
            max={tempo.max}
            value={snap.tempo}
            aria-valuetext={`${snap.tempo} bpm`}
            onChange={(v) => ctrl.setTempo(v)}
          />
          <output htmlFor={tempoId}>{snap.tempo} bpm</output>
        </span>
      )}
      <span className={styles.position} data-testid={testId('status-line')}>
        {snap.countIn !== null ? (
          <>Count-in, {snap.countIn}</>
        ) : (
          <>
            Bar {snap.bar + 1} of {barCount},{' '}
            <span className={styles.chord}>
              {snap.chordSymbol ? formatChord(snap.chordSymbol, keyContext, notation) : ''}
            </span>
          </>
        )}
      </span>
      {children ? <span className={styles.group}>{children}</span> : null}
    </div>
  );
}
