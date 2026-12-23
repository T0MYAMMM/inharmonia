import type { Mode } from '../theory';
import type { SectionType } from './sections';

/**
 * Stored chart shape. Bump it and add a step to `migrateChart` when the shape
 * changes. 2: a bar may hold its lyrics.
 */
export const CHART_VERSION = 2;

export const LIMITS = {
  title: 80,
  notes: 500,
  sections: 24,
  barsPerSection: 32,
  form: 40,
  /** Bars once the form is written out, repeats included. */
  expandedBars: 400,
  chordsPerBar: 4,
  repeat: 8,
  /** Characters of lyrics in one bar. */
  lyric: 120,
} as const;

/** A chord in a bar, or N.C. (no chord), lasting `beats`. */
export interface ChartChord {
  symbol: string;
  beats: number;
}

export interface ChartBar {
  /** 1 to 4 chords whose beats add up to the bar. */
  chords: ChartChord[];
  /**
   * The words sung over this bar, one line, kept only when you ask, on this
   * device. Only a chart's own sections hold them: sequences, handoffs and
   * exports (unless lyrics are included) are made without them.
   */
  lyric?: string;
}

export interface ChartSection {
  id: string;
  /** As the user wrote it: "Bait 2", "Reff", "Chorus". */
  label: string;
  /** What it is, for logic: Bait → verse, Reff → chorus. */
  type: SectionType;
  bars: ChartBar[];
  /** Play the section this many times wherever it appears in the form. */
  repeat: number;
}

/**
 * A song as a chord chart: sections entered once, a form that orders them, and
 * the key, tempo and meter: chord symbols, section labels, structure and your
 * own notes. Lyrics are there only if you chose to keep them, a line per bar
 * (`ChartBar.lyric`); they stay on this device.
 */
export interface ChordChart {
  version: number;
  title: string;
  key: { tonic: string; mode: Mode };
  tempo: number;
  meter: { beats: 3 | 4; unit: 4 };
  sections: ChartSection[];
  /** Section ids in play order; a section may appear many times. */
  form: string[];
  /** Free text the user typed ("slow down in the bridge"); never filled from a paste. */
  notes: string;
}

export type SimplifyLevel = 'original' | 'simplified' | 'basic';

/**
 * How the chart is shown and played. Kept beside the chart, which stays exactly
 * as entered.
 */
export interface ChartView {
  /** Semitones, -11 to 11. */
  transpose: number;
  simplify: SimplifyLevel;
  /** Accompaniment style id. */
  style: string;
  /** Show Roman numerals under the chord symbols. */
  showFunction: boolean;
  /** Show each bar's lyrics under it, when the chart has any. */
  showLyrics: boolean;
}

/** Accompaniment styles for singing while playing, each a left-hand pattern applied to the chart. */
export const CHART_STYLES = [
  { id: 'triad-root', name: 'Triad and root', note: 'Right-hand triad, left-hand root, held.' },
  { id: 'block-both', name: 'Block chords', note: 'Both hands together on beats 1 and 3.' },
  { id: 'root-fifth', name: 'Root and fifth', note: 'Left hand root then fifth, triad held.' },
  { id: 'arpeggio-8ths', name: 'Broken chords', note: 'The chord up and back in 8ths.' },
  { id: 'held', name: 'Right hand only', note: 'Just the triad, held: start here.' },
] as const;

export type ChartStyle = (typeof CHART_STYLES)[number]['id'];

export const DEFAULT_VIEW: ChartView = {
  transpose: 0,
  simplify: 'original',
  style: 'triad-root',
  showFunction: false,
  showLyrics: true,
};

/** Even splits of a bar: 4/4 as 4, 2+2, 2+1+1, 1+1+1+1; 3/4 as 3, 2+1, 1+1+1, 1+1+½+½. */
export function evenBeats(count: number, beatsPerBar: number): number[] {
  const n = Math.max(1, Math.min(LIMITS.chordsPerBar, count));
  if (beatsPerBar === 3) return [[3], [2, 1], [1, 1, 1], [1, 1, 0.5, 0.5]][n - 1]!;
  return [[4], [2, 2], [2, 1, 1], [1, 1, 1, 1]][n - 1]!;
}

/** A bar of these chords, split evenly. */
export function barOf(symbols: readonly string[], beatsPerBar: number): ChartBar {
  const beats = evenBeats(symbols.length, beatsPerBar);
  return {
    chords: symbols
      .slice(0, LIMITS.chordsPerBar)
      .map((symbol, i) => ({ symbol, beats: beats[i]! })),
  };
}

export interface FormEntry {
  section: ChartSection;
  /** Index into `form`. */
  index: number;
}

/** The form with sections looked up, skipping ids that no longer exist. */
export function formEntries(chart: Pick<ChordChart, 'form' | 'sections'>): FormEntry[] {
  const byId = new Map(chart.sections.map((s) => [s.id, s]));
  return chart.form.flatMap((id, index) => {
    const section = byId.get(id);
    return section ? [{ section, index }] : [];
  });
}

/** Bars in play order, with each pass of each section marked where it starts. */
export function expandForm(
  chart: Pick<ChordChart, 'form' | 'sections'>,
): { bar: ChartBar; section: ChartSection; startsSection: boolean; pass: number }[] {
  const out: { bar: ChartBar; section: ChartSection; startsSection: boolean; pass: number }[] = [];
  for (const { section } of formEntries(chart))
    for (let pass = 0; pass < section.repeat; pass++)
      section.bars.forEach((bar, i) =>
        out.push({ bar, section, startsSection: i === 0 && pass === 0, pass }),
      );
  return out;
}

/** A blank chart to start from. */
export function emptyChart(title = ''): ChordChart {
  return {
    version: CHART_VERSION,
    title,
    key: { tonic: 'C', mode: 'major' },
    tempo: 80,
    meter: { beats: 4, unit: 4 },
    sections: [],
    form: [],
    notes: '',
  };
}

/**
 * The sections played more than once in a row, by the played bar each starts
 * at: a section of 4 bars marked ×8 is one entry, however often the form has it.
 */
export function playedRepeats(
  chart: Pick<ChordChart, 'form' | 'sections'>,
): ReadonlyMap<number, number> {
  const out = new Map<number, number>();
  let start = 0;
  for (const { section } of formEntries(chart)) {
    const length = section.bars.length * section.repeat;
    // A chart cut at the limit ends mid-way, and is written out there.
    if (section.repeat > 1 && start + length <= LIMITS.expandedBars) out.set(start, section.repeat);
    start += length;
  }
  return out;
}
