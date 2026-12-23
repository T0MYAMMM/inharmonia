import { forwardRef, memo, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { BREAKPOINTS, useMediaQuery } from '@/app/hooks';
import type { CompiledBar, CompiledLesson } from '@/core/content/compile';
import {
  prettyNumeral,
  doHeader,
  formatChord,
  formatNote,
  type AccidentalStyle,
  type KeyContext,
  type NotationSystem,
} from '@/core/notation';
import { Field } from '@/ui/Field';
import { NoteLabel } from '@/ui/NoteLabel';
import { RangeInput } from '@/ui/RangeInput';
import { Segmented } from '@/ui/Segmented';
import type { Timing } from '@/core/practice';
import { Select } from '@/ui/Select';
import type { SongMode } from './SongController';
import { barDensity } from './scoreLayout';
import type { FallingHand } from './fallingNotesLayout';
import styles from './Score.module.css';

export interface ScoreProps {
  compiled: CompiledLesson;
  notation: NotationSystem;
  accidentalStyle: AccidentalStyle;
  mode: SongMode;
  currentBar: number;
  /** Show each chord's Roman numeral under its symbol (progressions). */
  showNumerals?: boolean;
  /** Play-along results by chord id. */
  chordScores?: Readonly<Record<string, Timing>>;
  /** Listen: chip under the playhead. */
  activeChipId: string | null;
  /** Practice: the target chip (melody) or chord (left hand), and its beat. */
  targetChipId: string | null;
  targetChordId: string | null;
  targetBeat: number;
  /** Focus: the page around the score is hidden. */
  focused?: boolean;
  /** True while the page must stay where it is: the current bar is not scrolled into view. */
  holdFollow?: () => boolean;
  onSelectBar: (index: number) => void;
  /** Share the selected roll settings with the floating keyboard dock. */
  onFallingChange?: (options: FallingViewOptions | null) => void;
  /** Controlled preferences so edits in Full Screen update the score toolbar. */
  fallingSelected?: FallingViewOptions | null;
  /**
   * The words sung over each bar, by bar index (a chart's kept lyrics), shown
   * under its chords. Only the chart page passes them; they never enter the lesson.
   */
  lyrics?: readonly (string | undefined)[];
  /**
   * How many times a section is played in a row, by the bar it starts at. It is
   * shown once, and its bars are those of the time that is playing.
   */
  repeats?: ReadonlyMap<number, number>;
}

export interface FallingViewOptions {
  hand: FallingHand;
  lookAheadBeats: number;
}

type ScoreView = 'overview' | 'follow' | 'falling';

const VIEW_OPTIONS = [
  { value: 'overview', label: 'Overview' },
  { value: 'follow', label: 'Follow along' },
  { value: 'falling', label: 'Falling notes' },
] as const;

/** The transport remains the source of truth for the bar and note in both layouts. */
export function Score(props: ScoreProps) {
  const { compiled, notation, mode, currentBar } = props;
  const keyContext = compiled.lesson.key;
  const sections = groupSections(compiled.bars);
  const isSong = compiled.lesson.kind === 'song';
  const [view, setView] = useState<ScoreView>(() =>
    isSong &&
    compiled.lesson.level === 'advanced' &&
    compiled.bars.some((bar) => bar.rh.filter((n) => n.note).length >= 9)
      ? 'follow'
      : 'overview',
  );
  // On a phone, Practice opens Follow Along, where every note of the bar is
  // shown with its beat; Overview summarises a bar of five notes or more. The
  // view it found comes back when Practice ends, unless one was picked by hand.
  const compact = useMediaQuery(BREAKPOINTS.compact);
  const [returnTo, setReturnTo] = useState<ScoreView | null>(null);
  const lastMode = useRef<SongMode>('listen');
  useEffect(() => {
    const entered = mode === 'practice' && lastMode.current !== 'practice';
    const left = mode !== 'practice' && lastMode.current === 'practice';
    lastMode.current = mode;
    if (!isSong) return;
    if (entered && compact && view === 'overview') {
      setReturnTo(view);
      setView('follow');
    } else if (left && returnTo !== null) {
      setView(returnTo);
      setReturnTo(null);
    }
  }, [mode, compact, isSong, view, returnTo]);
  const pickView = (v: ScoreView) => {
    setReturnTo(null);
    setView(v);
  };
  const [zoom, setZoom] = useState(100);
  const [localFallingHand, setFallingHand] = useState<FallingHand>('both');
  const [localLookAhead, setLookAheadBeats] = useState(4);
  const fallingHand = props.fallingSelected?.hand ?? localFallingHand;
  const lookAheadBeats = props.fallingSelected?.lookAheadBeats ?? localLookAhead;
  const shownView = isSong ? view : 'overview';
  const onFallingChange = props.onFallingChange;
  useEffect(() => {
    onFallingChange?.(shownView === 'falling' ? { hand: fallingHand, lookAheadBeats } : null);
  }, [onFallingChange, shownView, fallingHand, lookAheadBeats]);
  const currentRef = useRef<HTMLDivElement | null>(null);
  const current = compiled.bars[currentBar] ?? compiled.bars[0]!;
  const sectionAt = [...sections].reverse().find((sec) => sec.startIndex <= current.index);
  // Focus moves everything on the page: the current bar is brought back like after a new view.
  const layout = `${shownView}${props.focused ? ' focused' : ''}`;
  useScrollIntoView(currentRef, currentBar, layout, props.holdFollow);

  const card = (bar: CompiledBar, follow: boolean, key: number = bar.index) => {
    const isCurrent = bar.index === currentBar;
    return (
      <BarCard
        key={key}
        ref={isCurrent ? currentRef : undefined}
        bar={bar}
        barCount={compiled.bars.length}
        keyContext={keyContext}
        notation={notation}
        accidentalStyle={props.accidentalStyle}
        mode={mode}
        current={isCurrent}
        activeId={
          props.activeChipId?.startsWith('rh-' + bar.index + '-') ? props.activeChipId : null
        }
        targetId={
          props.targetChipId?.startsWith('rh-' + bar.index + '-') ? props.targetChipId : null
        }
        targetChordId={
          props.targetChordId?.startsWith('chord-' + bar.index + '-') ? props.targetChordId : null
        }
        doneBefore={mode === 'practice' ? props.targetBeat : -Infinity}
        showNumerals={props.showNumerals ?? false}
        chordScores={props.chordScores ?? NO_SCORES}
        onSelect={props.onSelectBar}
        follow={follow}
        zoom={zoom}
        lyric={props.lyrics?.[bar.index]}
      />
    );
  };

  return (
    <div className={styles.score} data-score-view={shownView}>
      {notation === 'angka' ? <p className={styles.doHeader}>{doHeader(keyContext)}</p> : null}
      {isSong ? (
        <div className={styles.scoreTools} data-testid="score-tools">
          <Segmented label="Score view" value={view} options={VIEW_OPTIONS} onChange={pickView} />
          {shownView === 'falling' ? (
            <div className={styles.followTools}>
              <Field label="Displayed hands">
                <Select
                  data-testid="falling-hand"
                  aria-label="Displayed hands"
                  value={fallingHand}
                  onChange={(event) => {
                    const hand = event.target.value as FallingHand;
                    setFallingHand(hand);
                    props.onFallingChange?.({ hand, lookAheadBeats });
                  }}
                >
                  <option value="both">Both hands</option>
                  <option value="rh">Right hand</option>
                  <option value="lh">Left hand</option>
                </Select>
              </Field>
              <Field label="Look ahead">
                <Select
                  aria-label="Look ahead"
                  data-testid="falling-lookahead"
                  value={lookAheadBeats}
                  onChange={(event) => {
                    const beats = Number(event.target.value);
                    setLookAheadBeats(beats);
                    props.onFallingChange?.({ hand: fallingHand, lookAheadBeats: beats });
                  }}
                >
                  <option value={4}>4 beats</option>
                  <option value={8}>8 beats</option>
                </Select>
              </Field>
            </div>
          ) : null}
          {shownView === 'follow' ? (
            <div className={styles.followTools}>
              <button
                className={styles.navButton}
                type="button"
                onClick={() => props.onSelectBar(current.index - 1)}
                disabled={current.index === 0}
                aria-label="Previous bar"
              >
                Previous
              </button>
              <strong className={styles.barPosition}>
                Bar {current.index + 1} of {compiled.bars.length}
              </strong>
              <button
                className={styles.navButton}
                type="button"
                onClick={() => props.onSelectBar(current.index + 1)}
                disabled={current.index === compiled.bars.length - 1}
                aria-label="Next bar"
              >
                Next
              </button>
              {sections.length > 1 ? (
                <Field label="Section">
                  <Select
                    aria-label="Jump to section"
                    value={sectionAt?.startIndex ?? 0}
                    onChange={(event) => props.onSelectBar(Number(event.target.value))}
                  >
                    {sections.map((section) => (
                      <option key={section.startIndex} value={section.startIndex}>
                        {section.title ?? 'Opening'} (bar {section.startIndex + 1})
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : null}
              <Field label={<>Note size: {zoom}%</>}>
                <RangeInput
                  className={styles.zoom}
                  min={75}
                  max={175}
                  step={25}
                  value={zoom}
                  data-testid="score-zoom"
                  onChange={setZoom}
                  aria-label="Note size"
                />
              </Field>
            </div>
          ) : null}
        </div>
      ) : null}
      {shownView === 'falling' ? (
        <p className={styles.followHint} data-testid="falling-score-hint">
          Falling notes appear above the floating playable keyboard. Notes descend onto the same
          keys used in Overview and Follow along; scroll the piano sideways on small screens to
          follow the melody.
        </p>
      ) : shownView === 'follow' ? (
        <section className={styles.followSection} aria-label="Follow along score">
          {sectionAt?.title ? <h2 className={styles.sectionTitle}>{sectionAt.title}</h2> : null}
          {card(current, true)}
          <p className={styles.followHint}>
            Notes stay readable at their actual rhythm. Scroll the note strip sideways, or use
            Previous and Next to move by bar.
          </p>
        </section>
      ) : (
        sections.map((sec) => {
          const times = props.repeats?.get(sec.startIndex) ?? 1;
          const length = sec.bars.length / times;
          const into = currentBar - sec.startIndex;
          const playing = into >= 0 && into < sec.bars.length;
          const time = playing ? Math.floor(into / length) : 0;
          return (
            <section
              key={sec.startIndex}
              className={styles.section}
              aria-label={sec.title ?? 'Bars'}
            >
              {sec.title ? (
                <h2 className={styles.sectionTitle}>
                  {sec.title}
                  {times > 1 ? ` ×${times}` : ''}
                  {times > 1 && playing ? (
                    <span className={styles.time} data-testid="section-time">
                      time {time + 1} of {times}
                    </span>
                  ) : null}
                </h2>
              ) : null}
              <div className={styles.grid}>
                {sec.bars
                  .slice(time * length, (time + 1) * length)
                  .map((bar, i) => card(bar, false, sec.startIndex + i))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

interface BarCardProps {
  bar: CompiledBar;
  barCount: number;
  keyContext: KeyContext;
  notation: NotationSystem;
  accidentalStyle: AccidentalStyle;
  mode: SongMode;
  current: boolean;
  showNumerals: boolean;
  chordScores: Readonly<Record<string, Timing>>;
  activeId: string | null;
  targetId: string | null;
  targetChordId: string | null;
  /** Chips that start before this beat show as done. */
  doneBefore: number;
  onSelect: (index: number) => void;
  follow: boolean;
  zoom: number;
  /** The words sung over this bar, as plain text. */
  lyric?: string;
}

const BarCard = memo(
  forwardRef<HTMLDivElement, BarCardProps>(function BarCard(
    {
      bar,
      barCount,
      keyContext,
      notation,
      accidentalStyle,
      mode,
      current,
      activeId,
      targetId,
      targetChordId,
      doneBefore,
      showNumerals,
      chordScores,
      onSelect,
      follow,
      zoom,
      lyric,
    }: BarCardProps,
    ref,
  ) {
    const chordText = bar.chords.map((c) => formatChord(c.symbol, keyContext, notation)).join(', ');
    const angka = notation === 'angka';
    const noteCount = bar.rh.filter((n) => n.note !== null).length;
    const density = barDensity(bar);
    const noteStrip = useRef<HTMLDivElement | null>(null);

    // Keep the sounding note (or the practice target) visible within the strip,
    // without unexpectedly scrolling the entire document.
    useEffect(() => {
      if (!follow) return;
      const id = mode === 'practice' ? targetId : activeId;
      const strip = noteStrip.current;
      if (!id || !strip) return;
      const chip = [...strip.querySelectorAll<HTMLElement>('[data-chip]')].find(
        (node) => node.dataset.chip === id,
      );
      const slot = chip?.closest<HTMLElement>('[data-note-slot]');
      if (!slot) return;
      const left = slot.offsetLeft;
      const right = left + slot.offsetWidth;
      if (left >= strip.scrollLeft + 24 && right <= strip.scrollLeft + strip.clientWidth - 24)
        return;
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      strip.scrollTo({
        left: Math.max(0, left - strip.clientWidth * 0.3),
        behavior: reduceMotion ? 'instant' : 'smooth',
      });
    }, [activeId, targetId, follow, mode, zoom, bar.index]);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(bar.index);
      }
    };
    return (
      <div
        ref={ref}
        role="button"
        tabIndex={0}
        className={[styles.bar, follow ? styles.followBar : ''].filter(Boolean).join(' ')}
        data-density={density}
        aria-current={current ? 'true' : undefined}
        data-bar={bar.index}
        onClick={() => onSelect(bar.index)}
        onKeyDown={onKeyDown}
      >
        {/* The name comes from this text, so voice control can say the bar number shown. */}
        <span className="visually-hidden">
          Bar {bar.index + 1} of {barCount}, {chordText}.
          {noteCount > 0 ? ` ${noteCount} melody ${noteCount === 1 ? 'note' : 'notes'}.` : ''}
          {lyric ? ` Lyrics: ${lyric}.` : ''}
          {ACTION[mode]}
        </span>
        <span className={styles.barNumber} aria-hidden="true">
          {bar.index + 1}
        </span>
        <div className={styles.chords} aria-hidden="true">
          {bar.chords.map((c) => (
            <span
              key={c.id}
              className={styles.chord}
              data-state={c.id === targetChordId ? 'target' : undefined}
              style={{ flexGrow: c.beats, flexBasis: 0, fontSize: `${0.82 + c.beats * 0.1}rem` }}
            >
              <span className={styles.chordText}>
                {formatChord(c.symbol, keyContext, notation)}
              </span>
              {c.original ? (
                <span className={styles.original} data-testid="original-chord">
                  {formatChord(c.original, keyContext, notation)}
                </span>
              ) : null}
              {showNumerals && c.numeral && notation !== 'roman' ? (
                <span className={styles.numeral}>{prettyNumeral(c.numeral)}</span>
              ) : null}
              {chordScores[c.id] ? (
                <span className={styles.result} data-result={chordScores[c.id]}>
                  {RESULT_WORDS[chordScores[c.id]!]}
                </span>
              ) : null}
            </span>
          ))}
        </div>
        {lyric ? (
          <p className={styles.lyric} aria-hidden="true" data-testid="bar-lyric">
            {lyric}
          </p>
        ) : null}
        {!follow && density === 'dense' ? (
          <div className={styles.denseSummary} data-testid="dense-summary" aria-hidden="true">
            <strong>{noteCount} notes</strong>
            <span>Open Follow along to read every note</span>
            <span className={styles.rhythm}>
              {bar.rh.map((note) => (
                <i key={note.id} style={{ flexGrow: note.beats }} />
              ))}
            </span>
          </div>
        ) : null}
        {!follow && density === 'wide' ? (
          <div className={styles.mobileSummary} aria-hidden="true">
            {noteCount} notes · Use Follow along to see each note
          </div>
        ) : null}
        {follow ? (
          <span className="visually-hidden">
            Written melody: {bar.rh.map((n) => n.note?.name ?? 'rest').join(', ')}.
          </span>
        ) : null}
        {bar.rh.length > 0 ? (
          <div
            ref={noteStrip}
            className={[styles.chips, follow ? styles.followChips : ''].filter(Boolean).join(' ')}
            aria-hidden="true"
            data-ties={bar.rh.some((n) => n.tiedTo || n.tiedFrom) || undefined}
          >
            {bar.rh.map((n) => {
              const state =
                n.id === activeId
                  ? 'active'
                  : n.id === targetId
                    ? 'target'
                    : n.startBeat < doneBefore - 1e-9
                      ? 'done'
                      : undefined;
              const inBar = (id: string | undefined) => !!id?.startsWith(`rh-${bar.index}-`);
              return (
                <span
                  key={n.id}
                  className={styles.chipSlot}
                  data-note-slot
                  style={
                    follow
                      ? {
                          flex: '0 0 auto',
                          width: Math.max(48, n.beats * 64) * (zoom / 100),
                        }
                      : { flexGrow: n.beats, flexBasis: 0 }
                  }
                >
                  {follow &&
                  Math.abs(n.startBeat - bar.startBeat - Math.round(n.startBeat - bar.startBeat)) <
                    1e-8 ? (
                    <span className={styles.beatTag} aria-hidden="true">
                      {Math.round(n.startBeat - bar.startBeat) + 1}
                    </span>
                  ) : null}
                  <span
                    className={styles.chip}
                    data-state={state}
                    data-chip={n.id}
                    data-angka={angka || undefined}
                  >
                    {n.note ? (
                      <NoteLabel
                        label={formatNote(n.note, keyContext, {
                          system: notation,
                          accidentalStyle,
                        })}
                        angka={angka}
                        accidentalStyle={accidentalStyle}
                      />
                    ) : (
                      '·'
                    )}
                  </span>
                  {/* A tie is drawn in two halves that meet between the chips, or at the barline. */}
                  {n.tiedTo ? (
                    <span
                      className={styles.tieOut}
                      data-tie={n.id}
                      data-across={inBar(n.tiedTo) ? undefined : true}
                    />
                  ) : null}
                  {n.tiedFrom ? (
                    <span
                      className={styles.tieIn}
                      data-tie={n.tiedFrom}
                      data-across={inBar(n.tiedFrom) ? undefined : true}
                    />
                  ) : null}
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }),
);

const NO_SCORES: Readonly<Record<string, Timing>> = {};

const ACTION: Record<SongMode, string> = {
  listen: ' Play from here',
  practice: ' Practice from here',
  playalong: '',
};

const RESULT_WORDS: Record<Timing, string> = {
  'on-time': 'On time',
  early: 'Early',
  late: 'Late',
  missed: 'Missed',
};

function groupSections(bars: CompiledBar[]) {
  const out: { title: string | null; startIndex: number; bars: CompiledBar[] }[] = [];
  for (const b of bars) {
    if (b.section || out.length === 0)
      out.push({ title: b.section ?? null, startIndex: b.index, bars: [] });
    out[out.length - 1]!.bars.push(b);
  }
  return out;
}

/**
 * Keep the current bar visible: when it moves, or the view changes, and it is
 * off-screen, under the sticky controls or behind the keyboard dock, scroll it
 * to the middle of the visible area (smoothly unless reduced motion). Not when
 * the score first appears: the page opens at its top, where Play is.
 */
function useScrollIntoView(
  ref: React.RefObject<HTMLDivElement | null>,
  bar: number,
  view: string,
  hold?: () => boolean,
) {
  const shown = useRef<{ bar: number; view: string } | null>(null);
  useEffect(() => {
    const before = shown.current;
    shown.current = { bar, view };
    if (!before || (before.bar === bar && before.view === view)) return;
    const el = ref.current;
    if (!el || (before.view === view && hold?.())) return;
    const rect = el.getBoundingClientRect();
    const dock = document.querySelector('[data-dock]');
    const panel = document.querySelector('[data-sticky-panel]');
    const bottom = dock ? dock.getBoundingClientRect().top : window.innerHeight;
    const panelBottom = panel ? panel.getBoundingClientRect().bottom : 0;
    const top =
      getComputedStyle(panel ?? document.body).position === 'sticky' ? Math.max(0, panelBottom) : 0;
    if (rect.top >= top && rect.bottom <= bottom) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delta = rect.top + rect.height / 2 - (top + bottom) / 2;
    window.scrollBy?.({ top: delta, behavior: reduce ? 'auto' : 'smooth' });
  }, [ref, bar, view, hold]);
}
