import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compileLesson } from '@/core/content/compile';
import { DEFAULT_RULES, LESSON_SCHEMA_VERSION, type Lesson } from '@/core/content/types';
import { PATTERNS } from '@/content/patterns';
import { Score, type ScoreProps } from './Score';
import { barDensity } from './scoreLayout';

function lesson(level: 'easy' | 'advanced'): Lesson {
  const bar = (notes: number, section?: string) => ({
    ...(section ? { section } : {}),
    chords: [{ symbol: 'C', beats: 4 }],
    rh: Array.from({ length: notes }, (_, i) => ({
      note: i % 2 ? 'G4' : 'E4',
      beats: 4 / notes,
    })),
  });
  return {
    id: 'density-' + level,
    schemaVersion: LESSON_SCHEMA_VERSION,
    kind: 'song',
    title: 'Density test',
    source: { kind: 'original', author: 'Test' },
    piece: 'density-test',
    level,
    key: { tonic: 'C', mode: 'major' },
    meter: { beats: 4, unit: 4 },
    tempo: { default: 80, min: 40, max: 120 },
    lhPattern: 'held',
    rules: DEFAULT_RULES,
    bars: [bar(4, 'Opening'), bar(8, 'Variations'), bar(16)],
  };
}

function props(level: 'easy' | 'advanced', onSelectBar = vi.fn()): ScoreProps {
  return {
    compiled: compileLesson(lesson(level), PATTERNS),
    notation: 'letter',
    accidentalStyle: 'slash',
    mode: 'listen',
    currentBar: 0,
    activeChipId: null,
    targetChipId: null,
    targetChordId: null,
    targetBeat: 0,
    onSelectBar,
  };
}

describe('adaptive score layout', () => {
  it('spans medium-density bars and summarizes dense bars in Overview', () => {
    const p = props('easy');
    expect(p.compiled.bars.map(barDensity)).toEqual(['normal', 'wide', 'dense']);
    const { container } = render(<Score {...p} />);
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'overview');
    expect(container.querySelector('[data-bar="1"]')).toHaveAttribute('data-density', 'wide');
    expect(container.querySelector('[data-bar="2"]')).toHaveAttribute('data-density', 'dense');
    expect(screen.getByTestId('dense-summary')).toHaveTextContent('16 notes');
  });

  it('defaults dense Advanced songs to Follow along with unsqueezed note widths', () => {
    const { container } = render(<Score {...props('advanced')} />);
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'follow');
    expect(container.querySelectorAll('[data-chip]')).toHaveLength(4);
    const firstSlot = container.querySelector('[data-note-slot]') as HTMLElement;
    expect(firstSlot.style.width).toBe('64px');
    fireEvent.change(screen.getByRole('slider', { name: 'Note size' }), {
      target: { value: '150' },
    });
    expect(firstSlot.style.width).toBe('96px');
  });

  it('switches modes without affecting transport and browses sections and measures', () => {
    const onSelectBar = vi.fn();
    const p = props('advanced', onSelectBar);
    const { container, rerender } = render(<Score {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next bar' }));
    expect(onSelectBar).toHaveBeenLastCalledWith(1);
    rerender(<Score {...p} currentBar={1} />);
    expect(container.querySelector('[data-bar="1"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-chip]')).toHaveLength(8);
    fireEvent.change(screen.getByRole('combobox', { name: 'Jump to section' }), {
      target: { value: '0' },
    });
    expect(onSelectBar).toHaveBeenLastCalledWith(0);
    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'overview');
    expect(screen.getAllByTestId('dense-summary')).toHaveLength(1);
    fireEvent.click(screen.getByRole('radio', { name: 'Follow along' }));
    expect(container.querySelectorAll('[data-chip]')).toHaveLength(8);
  });

  it('moves Falling notes settings to the floating keyboard while leaving the score unboxed', () => {
    const onFallingChange = vi.fn();
    const p = props('easy');
    const { container, rerender } = render(<Score {...p} onFallingChange={onFallingChange} />);
    expect(onFallingChange).toHaveBeenLastCalledWith(null);

    fireEvent.click(screen.getByRole('radio', { name: 'Falling notes' }));
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'falling');
    expect(screen.getByTestId('falling-score-hint')).toBeInTheDocument();
    expect(screen.queryByTestId('falling-notes')).not.toBeInTheDocument();
    expect(onFallingChange).toHaveBeenLastCalledWith({ hand: 'both', lookAheadBeats: 4 });

    fireEvent.change(screen.getByRole('combobox', { name: 'Displayed hands' }), {
      target: { value: 'lh' },
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Look ahead' }), {
      target: { value: '8' },
    });
    expect(onFallingChange).toHaveBeenLastCalledWith({ hand: 'lh', lookAheadBeats: 8 });

    rerender(<Score {...p} mode="practice" targetBeat={2} onFallingChange={onFallingChange} />);
    expect(screen.getByTestId('falling-score-hint')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'overview');
    expect(onFallingChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps score navigation out of progression drills', () => {
    const p = props('easy');
    const progression = {
      ...p.compiled,
      lesson: { ...p.compiled.lesson, kind: 'progression' as const },
    };
    const { container } = render(<Score {...p} compiled={progression} />);
    expect(container.firstElementChild).toHaveAttribute('data-score-view', 'overview');
    expect(screen.queryByTestId('score-tools')).not.toBeInTheDocument();
  });
});

describe('the view on a phone', () => {
  const stubWidth = (compact: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: compact && query === '(max-width: 600px)',
      addEventListener() {},
      removeEventListener() {},
    }));
  afterEach(() => vi.unstubAllGlobals());

  it('opens Follow along for Practice under 600px, and returns to Overview after', () => {
    stubWidth(true);
    const { rerender } = render(<Score {...props('easy')} />);
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    rerender(<Score {...props('easy')} mode="practice" />);
    expect(screen.getByRole('radio', { name: 'Follow along' })).toBeChecked();
    expect(screen.getByRole('region', { name: 'Follow along score' })).toBeInTheDocument();
    rerender(<Score {...props('easy')} mode="listen" />);
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
  });

  it('keeps a view picked by hand during Practice', () => {
    stubWidth(true);
    const { rerender } = render(<Score {...props('easy')} mode="practice" />);
    expect(screen.getByRole('radio', { name: 'Follow along' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'Overview' }));
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
    rerender(<Score {...props('easy')} mode="listen" />);
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
  });

  it('leaves Overview alone on a wider screen', () => {
    stubWidth(false);
    const { rerender } = render(<Score {...props('easy')} />);
    rerender(<Score {...props('easy')} mode="practice" />);
    expect(screen.getByRole('radio', { name: 'Overview' })).toBeChecked();
  });
});

describe('following the current bar', () => {
  it('leaves the page where it is when the score appears, and follows the bar after', () => {
    // Every bar sits below the screen, as the first bar does under a phone's header.
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue({ top: 2000, bottom: 2100, height: 100 } as DOMRect);
    const scrollBy = vi.fn();
    vi.stubGlobal('scrollBy', scrollBy);
    const p = props('easy');
    const { rerender } = render(<Score {...p} />);
    expect(scrollBy).not.toHaveBeenCalled();
    rerender(<Score {...p} currentBar={1} />);
    expect(scrollBy).toHaveBeenCalledOnce();
    rect.mockRestore();
    vi.unstubAllGlobals();
  });
});

describe('a section played more than once', () => {
  const chart = (): ScoreProps => {
    const four = lesson('easy');
    const bar = { chords: [{ symbol: 'C', beats: 4 }] };
    const bars = [
      { ...bar, section: 'Verse' },
      bar,
      bar,
      bar,
      bar,
      bar,
      { ...bar, section: 'End' },
    ];
    return {
      ...props('easy'),
      compiled: compileLesson({ ...four, kind: 'chart', bars }, PATTERNS),
      repeats: new Map([[0, 3]]),
    };
  };
  const shown = (el: HTMLElement) =>
    [...el.querySelectorAll('[data-bar]')].map((b) => Number(b.getAttribute('data-bar')));

  it('is shown once with its count, and its bars are those of the time playing', () => {
    const p = chart();
    const { container, rerender } = render(<Score {...p} />);
    expect(shown(container)).toEqual([0, 1, 6]);
    expect(screen.getByRole('heading', { name: /^Verse ×3/ })).toHaveTextContent('time 1 of 3');
    rerender(<Score {...p} currentBar={3} />);
    expect(shown(container)).toEqual([2, 3, 6]);
    expect(screen.getByTestId('section-time')).toHaveTextContent('time 2 of 3');
    expect(container.querySelector('[aria-current="true"]')).toHaveAttribute('data-bar', '3');
    fireEvent.click(container.querySelector('[data-bar="2"]')!);
    expect(p.onSelectBar).toHaveBeenLastCalledWith(2);
    rerender(<Score {...p} currentBar={6} />);
    expect(shown(container)).toEqual([0, 1, 6]);
    expect(screen.queryByTestId('section-time')).toBeNull();
  });

  it('keeps focus on the bar when the next time starts', () => {
    const p = chart();
    const { container, rerender } = render(<Score {...p} />);
    const first = container.querySelector<HTMLElement>('[data-bar="0"]')!;
    first.focus();
    rerender(<Score {...p} currentBar={2} />);
    expect(document.activeElement).toBe(first);
    expect(first).toHaveAttribute('data-bar', '2');
  });
});

describe('lyrics under the bars', () => {
  it("shows each bar's words as text, never markup, and marks the playing bar", () => {
    const markup = '<img src=x onerror="window.pwned=1">';
    const p = props('easy');
    const { container, rerender } = render(
      <Score {...p} lyrics={['lanterns on the water', undefined, markup]} />,
    );
    const words = screen.getAllByTestId('bar-lyric');
    expect(words.map((w) => w.textContent)).toEqual(['lanterns on the water', markup]);
    expect(container.querySelector('img')).toBeNull();
    expect((window as unknown as { pwned?: number }).pwned).toBeUndefined();
    expect(container.querySelector('[data-bar="1"] [data-testid="bar-lyric"]')).toBeNull();
    // The bar's name says its words, so they are heard as well as seen.
    expect(screen.getByRole('button', { name: /^Bar 1 of 3, C\./ })).toHaveAccessibleName(
      'Bar 1 of 3, C. 4 melody notes. Lyrics: lanterns on the water. Play from here',
    );
    expect(container.querySelector('[aria-current="true"]')).toHaveTextContent(
      'lanterns on the water',
    );
    rerender(<Score {...p} currentBar={2} lyrics={['lanterns on the water', undefined, markup]} />);
    expect(container.querySelector('[aria-current="true"]')).toHaveTextContent(markup);
  });

  it('shows none without lyrics', () => {
    render(<Score {...props('easy')} />);
    expect(screen.queryByTestId('bar-lyric')).toBeNull();
  });
});
