import { expect, test, type Locator, type Page } from '@playwright/test';
import { writeMidi } from '../src/core/midi/smf';
import { downloadSong } from './helpers';
import { openMidiMore } from './studioHelpers';

/** Every route, and the not-found states of the pages that load a saved item. */
const ROUTES = [
  '',
  'songs',
  'songs/ode-to-joy-easy',
  // A catalogue song not downloaded: its download page.
  'songs/minuet-in-g-easy',
  // A retired piece.
  'songs/senja-di-teras',
  'songs/mine/no-such-song',
  'songs/charts/new',
  'songs/charts/no-such-chart',
  'chords',
  'chords/drill',
  'chords/known',
  'progressions',
  'progressions/new',
  'progressions/ii-v-i',
  'fills',
  'fills/step-up',
  'ear',
  'progress',
  'studio',
  'studio/edit/no-such-song',
  'keyboard',
  'about',
  'compose',
  'no-such-page',
];

async function shell(page: Page) {
  // Studio keeps its landing in the page, hidden, while an editor is open.
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, 'the page scrolls sideways').toBeLessThanOrEqual(0);
}

test.describe('page shell', () => {
  for (const route of ROUTES) {
    test(`/${route} has one h1 and no sideways scroll`, async ({ page }) => {
      await page.goto(route);
      await shell(page);
    });
  }

  // The picked file's name widened the page on a phone.
  for (const route of ['songs', 'progressions']) {
    test(`/${route} keeps no sideways scroll after picking a file with a long name`, async ({
      page,
    }) => {
      await page.goto(route);
      await page
        .getByTestId('import-file')
        .first()
        .setInputFiles({
          name: 'inharmonia-progression-a-rather-long-name-someone-gave-it-2026.json',
          mimeType: 'application/json',
          buffer: Buffer.from('{"format":"nope"'),
        });
      await page.keyboard.press('Escape');
      await shell(page);
    });
  }

  test('the Studio MIDI editor has its own h1', async ({ page }) => {
    await page.goto('studio');
    await page.getByTestId('studio-new-midi').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('MIDI piano-roll editor');
    await shell(page);
  });
});

/**
 * Controls under 44px on a touch screen, on the page or inside `within` (a
 * selector). A Segmented counts by its group, whose options reach over its
 * padding; the crumb reaches past its line the same way. Links inside text
 * are left out, as WCAG leaves them out.
 */
async function smallTargets(page: Page, within = 'body') {
  return page.evaluate((root) => {
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden';
    };
    const targets = [
      ...document
        .querySelector(root)!
        .querySelectorAll<HTMLElement>(
          'button, select, summary, input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), [role=radiogroup], header a, footer a',
        ),
    ]
      .filter(visible)
      .filter((el) => el.getAttribute('role') !== 'radio')
      .filter((el) => !el.closest('[class*="crumb"]'))
      .filter((el) => !(el instanceof HTMLButtonElement && el.closest('[role=radiogroup]')));
    return targets
      .map((el) => {
        const r = el.getBoundingClientRect();
        const box = el.matches('input') ? el.parentElement!.getBoundingClientRect() : r;
        return {
          what: `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}"`,
          w: Math.round(box.width),
          h: Math.round(Math.max(r.height, el.matches('input') ? box.height : 0)),
        };
      })
      .filter((t) => t.h < 44 || t.w < 44)
      .map((t) => `${t.what} ${t.w}x${t.h}`);
  }, within);
}

/** An open menu inside the screen, 8px from each side, without the page widening or zooming out. */
async function menuFits(page: Page) {
  return page.getByRole('menu').evaluate((el) => {
    const r = el.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    return {
      inner: window.innerWidth,
      sideways: document.documentElement.scrollWidth - width,
      inside: r.left >= 8 && r.right <= width - 8,
    };
  });
}

test.describe('touch targets', () => {
  test.skip(({ isMobile }) => !isMobile, 'pointer: coarse is the phone project');

  for (const route of ['songs/ode-to-joy-easy', 'chords', 'progressions/ii-v-i', 'studio']) {
    test(`/${route} has no control under 44px`, async ({ page }) => {
      await page.goto(route);
      expect(await smallTargets(page)).toEqual([]);
    });
  }

  test('/chords with a sequence and a bar chosen has no control under 44px', async ({ page }) => {
    await page.goto('chords');
    const field = page.getByRole('textbox', { name: 'Type chords' });
    await field.fill('| C | Am | F G | G7 |');
    await field.press('Enter');
    await page.locator('[data-bar="2"]').click();
    await expect(page.getByTestId('bar-editor')).toBeVisible();
    expect(await smallTargets(page)).toEqual([]);
    const bars = await page
      .locator('[data-bar]')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(Math.min(...bars)).toBeGreaterThanOrEqual(44);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'the page scrolls sideways').toBeLessThanOrEqual(0);
  });

  test("the chart editor's bar, with its Lyrics field, has no control under 44px", async ({
    page,
  }) => {
    await page.goto('songs/charts/new');
    await page.getByRole('button', { name: 'Cancel' }).click();
    // A new section opens on its first bar.
    await page.getByTestId('add-section').selectOption('Verse');
    const editor = page.getByTestId('bar-editor');
    await expect(editor.getByRole('textbox', { name: 'Lyrics' })).toBeVisible();
    expect(await smallTargets(page, '[data-testid="bar-editor"]')).toEqual([]);
    const field = await editor.getByRole('textbox', { name: 'Lyrics' }).evaluate((el) => {
      const r = el.parentElement!.getBoundingClientRect();
      return { h: Math.round(r.height), w: Math.round(r.width) };
    });
    expect(field.h).toBeGreaterThanOrEqual(44);
    expect(field.w).toBeGreaterThan(200);
  });

  test('an open menu stays on the screen, and the page does not zoom out to fit it', async ({
    page,
  }) => {
    // On a phone Send to sits after the score, at the right of its row, and its notes make it wide.
    await page.goto('progressions/ii-v-i');
    await page
      .getByTestId('progression-actions')
      .getByRole('button', { name: /^Send to/ })
      .click();
    await expect(page.getByRole('menu')).toBeVisible();
    expect(await menuFits(page)).toEqual({ inner: 360, sideways: 0, inside: true });
    expect(await smallTargets(page)).toEqual([]);
    await page.keyboard.press('Escape');

    // And a section's, at the right of its heading, low on a long page.
    await makeChart(page);
    await page.getByRole('button', { name: 'Send to the Bridge' }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    expect(await menuFits(page)).toEqual({ inner: 360, sideways: 0, inside: true });
    await page.getByRole('menuitem', { name: 'Progressions' }).click();
    await expect(page.getByRole('heading', { name: 'New progression', level: 1 })).toBeVisible();
  });

  test('the MIDI editor has no control under 44px', async ({ page }) => {
    await page.goto('studio');
    await page.getByTestId('studio-new-midi').click();
    await expect(page.getByTestId('midi-header')).toBeVisible();
    expect(await smallTargets(page)).toEqual([]);
  });
});

test.describe('input', () => {
  test('the dock says which input is in use, and How to play explains each', async ({
    page,
    isMobile,
  }) => {
    await page.goto('keyboard');
    const status = page.getByTestId('input-status');
    const howTo = page.getByTestId('how-to-play');
    if (isMobile) {
      await expect(status).toHaveText(/Tap the keys/);
      await status.click();
      await expect(howTo).toBeVisible();
      await expect(howTo).toContainText('Tap the keys.');
      // No computer keys on a device that has none.
      await expect(howTo.getByRole('list')).toHaveCount(0);
      await expect(howTo.getByRole('heading', { name: 'MIDI keyboard' })).toBeVisible();
    } else {
      await expect(status).toHaveText(/Computer keys/);
      const key = page.locator('[data-midi="64"]');
      const box = (await key.boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height - 20);
      await expect(status).toHaveText(/Click the keys/);
      await page.keyboard.press('a');
      await expect(status).toHaveText(/Computer keys/);
      await status.click();
      const keys = howTo.getByRole('list', { name: 'Computer keys and their notes' });
      await expect(keys.getByRole('listitem')).toHaveCount(18);
      await expect(keys.getByRole('listitem').first()).toHaveText('AC4');
      await expect(howTo.getByRole('heading', { name: 'MIDI keyboard' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(howTo).toBeHidden();
      await expect(status).toBeFocused();
    }
  });
});

/**
 * A chord chart with three sections and a note, as a player would have one:
 * enough progressions in it that their line in the header runs to two lines
 * on a phone.
 */
async function makeChart(page: Page, lyrics: readonly string[] = []) {
  await page.goto('songs/charts/new');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByTestId('chart-title').fill('Harbour lights');
  await page.getByTestId('chart-notes').fill('Slow down in the last chorus.');
  const sections = [
    ['Verse', '| C | G | Am | F |\n| C | G | Am | F |'],
    ['Chorus', '| Am | F | C | G |'],
    ['Bridge', '| Dm7 | G7 | Cmaj7 | A7 |\n| Dm7 | G7 | C | N.C. |'],
  ] as const;
  for (const [i, [label, bars]] of sections.entries()) {
    await page.getByTestId('add-section').selectOption(label);
    await page.getByTestId(`edit-text-${i}`).click();
    await page.getByTestId('bars-text').fill(bars);
    await page.getByTestId('bars-apply').click();
  }
  // Words on the verse's bars, typed bar by bar.
  if (lyrics.length) {
    await page.getByTestId('bar-0-0').click();
    for (const words of lyrics) {
      await page.getByRole('textbox', { name: 'Lyrics' }).fill(words);
      await page.getByRole('textbox', { name: 'Lyrics' }).press('Enter');
    }
  }
  await page.getByTestId('chart-save').click();
  await expect(page.getByRole('heading', { name: 'Harbour lights', level: 1 })).toBeVisible();
}

/** A song of your own, from a MIDI file opened in Studio and saved. */
async function makeMySong(page: Page) {
  await page.goto('studio');
  await page.getByTestId('studio-import-midi').setInputFiles({
    name: 'Evening tune.mid',
    mimeType: 'audio/midi',
    buffer: Buffer.from(
      writeMidi({
        title: 'Evening tune',
        ppq: 480,
        tempo: 90,
        meter: { beats: 4, unit: 4 },
        tempos: [{ beat: 0, bpm: 90 }],
        meters: [{ beat: 0, numerator: 4, denominator: 4 }],
        tracks: [
          {
            id: 'melody',
            name: 'Melody',
            channel: 0,
            program: 0,
            muted: false,
            notes: [60, 64, 67, 72, 67, 64, 65, 69].map((midi, i) => ({
              id: `n${i}`,
              midi,
              startBeat: i,
              beats: 1,
              velocity: 90,
            })),
          },
        ],
      }),
    ),
  });
  await openMidiMore(page);
  await page.getByTestId('midi-save-song').click();
  await page.getByRole('link', { name: /Open saved song in Your songs/ }).click();
  await expect(page.getByRole('heading', { name: 'Evening tune', level: 1 })).toBeVisible();
}

test.describe('Play on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'a 360x780 phone is the mobile project');

  /** Play's whole button inside the first screen, once the page has settled. */
  async function playInFirstScreen(page: Page) {
    const play = page.getByTestId('play');
    await expect(play).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // Long enough for anything that would scroll the page on load to have done it.
    await page.waitForTimeout(1500);
    const box = await play.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, height: window.innerHeight, scrolled: window.scrollY };
    });
    expect(box.scrolled, 'the page scrolled by itself').toBe(0);
    expect(box.top, 'Play is above the screen').toBeGreaterThanOrEqual(0);
    expect(box.bottom, `Play ends ${Math.round(box.bottom)}px down`).toBeLessThanOrEqual(
      box.height,
    );
  }

  for (const [name, route] of [
    ['a song', 'songs/fur-elise-easy'],
    ['the welcome song', 'songs/twinkle-twinkle-easy'],
    ['a fill', 'fills/step-up'],
    ['a progression', 'progressions/ii-v-i'],
  ] as const) {
    test(`on ${name}, Play is in the first screen`, async ({ page }) => {
      await page.goto(route);
      await playInFirstScreen(page);
    });
  }

  test('on a progression, Edit, Send to and Export sit under the player', async ({ page }) => {
    await page.goto('progressions/ii-v-i');
    const play = page.getByTestId('play');
    const actions = page.getByTestId('progression-actions');
    await expect(actions.getByRole('link', { name: 'Make a copy to edit' })).toBeVisible();
    const [playTop, actionsTop] = await Promise.all([
      play.evaluate((el) => el.getBoundingClientRect().top),
      actions.evaluate((el) => el.getBoundingClientRect().top),
    ]);
    expect(actionsTop).toBeGreaterThan(playTop);
    await playInFirstScreen(page);
  });

  test('on Ear training, the pickers fold and Play is in the first screen', async ({ page }) => {
    await page.goto('ear?exercise=chords&level=major-minor');
    const fold = page.getByTestId('ear-pickers');
    await expect(fold.locator('summary')).toHaveText('Chord quality · Major or minor');
    await expect(fold).not.toHaveAttribute('open');
    await playInFirstScreen(page);
    // Open, the pickers are the same two groups as on a wider screen.
    await fold.locator('summary').click();
    await expect(page.getByRole('radiogroup', { name: 'Level' })).toBeVisible();
    await page.getByRole('radio', { name: 'Triads' }).click();
    await expect(fold.locator('summary')).toHaveText('Chord quality · Triads');
  });

  test('on Home, the way in is in the first screen, written for a phone', async ({ page }) => {
    await page.goto('');
    const start = page.getByRole('link', { name: 'Start with Twinkle, Twinkle' });
    await expect(start).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const box = await start.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { bottom: r.bottom, height: window.innerHeight, scrolled: window.scrollY };
    });
    expect(box.scrolled).toBe(0);
    expect(box.bottom, `the way in ends ${Math.round(box.bottom)}px down`).toBeLessThanOrEqual(
      box.height,
    );
    // A touch-only phone is told to tap the piano, not which computer keys to press.
    await expect(page.getByText('Find the keys.').locator('..')).toContainText(
      'Tap the piano at the foot of every practice page',
    );
    await expect(page.getByText(/use your computer keyboard/)).toHaveCount(0);
  });

  test('on a downloaded song, Play is in the first screen', async ({ page }) => {
    await downloadSong(page, 'minuet-in-g-easy');
    await page.reload();
    await playInFirstScreen(page);
  });

  test('on a chord chart, Play is in the first screen', async ({ page }) => {
    await makeChart(page);
    await page.reload();
    // The progressions found take two lines here; Play is still in view.
    await expect(page.getByTestId('chart-found')).toHaveText(
      'Progressions in it: I–V–vi–IV, vi–IV–I–V, ii–V–I. By section ↓',
    );
    const lines = await page.getByTestId('chart-found').evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return new Set([...range.getClientRects()].map((r) => Math.round(r.bottom))).size;
    });
    expect(lines).toBe(2);
    await playInFirstScreen(page);
  });

  test('on a chord chart with lyrics shown, Play is in the first screen', async ({ page }) => {
    // Invented words, one long run of letters among them, on all eight bars of the verse.
    await makeChart(page, [
      'lanterns on the water',
      'slow boats coming home',
      'every window golden',
      'harbourlightsharbourlightsharbourlightsharbourlightsharbourlights',
      'hold the evening',
      'hold it for a while',
      'ferry bells',
      'and the gulls go home',
    ]);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Show lyrics' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('[data-score-view]').getByTestId('bar-lyric')).toHaveCount(8);
    await expect(page.getByTestId('chart-found')).toHaveText(
      'Progressions in it: I–V–vi–IV, vi–IV–I–V, ii–V–I. By section ↓',
    );
    await playInFirstScreen(page);
    await shell(page);
  });

  test('on a song of your own, Play is in the first screen', async ({ page }) => {
    await makeMySong(page);
    await page.reload();
    await playInFirstScreen(page);
  });
});

test.describe('Play clear of the keyboard dock on a phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'a 360x780 phone is the mobile project');

  /**
   * Play's bottom edge above the keyboard dock's top edge, once the page has
   * settled. The dock stays at the foot of the screen, so Play behind it is
   * inside the screen but can't be seen or tapped.
   */
  async function playAboveDock(page: Page) {
    const play = page.getByTestId('play');
    await expect(play).toBeVisible();
    await expect(page.locator('[data-dock]')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    const box = await play.evaluate((el) => ({
      bottom: el.getBoundingClientRect().bottom,
      dock: document.querySelector('[data-dock]')!.getBoundingClientRect().top,
      scrolled: window.scrollY,
    }));
    expect(box.scrolled, 'the page scrolled by itself').toBe(0);
    expect(
      box.bottom,
      `Play ends ${Math.round(box.bottom)}px down, behind the dock from ${Math.round(box.dock)}px`,
    ).toBeLessThanOrEqual(box.dock);
  }

  for (const [name, route] of [
    ['a song', 'songs/fur-elise-easy'],
    ['the welcome song', 'songs/twinkle-twinkle-easy'],
    ['a fill', 'fills/step-up'],
    ['a progression', 'progressions/ii-v-i'],
  ] as const) {
    test(`on ${name}, Play ends above the keyboard dock`, async ({ page }) => {
      await page.goto(route);
      await playAboveDock(page);
    });
  }

  test('in the chord drill, Start and then the chord to play end above it', async ({ page }) => {
    await page.goto('chords/drill');
    const above = async (target: Locator) => {
      await expect(target).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const box = await target.evaluate((el) => ({
        bottom: el.getBoundingClientRect().bottom,
        dock: document.querySelector('[data-dock]')!.getBoundingClientRect().top,
        scrolled: window.scrollY,
      }));
      expect(box.scrolled, 'the page scrolled by itself').toBe(0);
      expect(box.bottom).toBeLessThanOrEqual(box.dock);
    };
    await above(page.getByTestId('start-drill'));
    await page.getByTestId('start-drill').click();
    await above(page.getByTestId('drill-prompt').locator('span').nth(1));
  });

  test('on a chord chart, Play ends above the keyboard dock', async ({ page }) => {
    await makeChart(page);
    await page.reload();
    await playAboveDock(page);
  });
});

test.describe('The chord drill beside the keyboard', () => {
  for (const [name, use] of [
    ['a 1366x768 laptop', { viewport: { width: 1366, height: 768 } }],
    [
      'an iPad held sideways',
      { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true },
    ],
  ] as const) {
    test.describe(`on ${name}`, () => {
      test.use(use);
      test.beforeEach(({ browserName: _ }, info) => {
        test.skip(info.project.name !== 'desktop', 'the size is set here; once is enough');
      });

      test('Start, then the round, are above the keys in the first screen', async ({ page }) => {
        /** Its whole height on screen and above the dock, with the page at its top. */
        const clear = async (what: string, target: Locator) => {
          await expect(target).toBeVisible();
          await expect(page.getByTestId('keyboard')).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          const box = await target.evaluate((el) => {
            const r = el.getBoundingClientRect();
            const dock = document.querySelector('[data-dock]')!.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom, dock: dock.top, scrolled: window.scrollY };
          });
          expect(box.scrolled, 'the page scrolled by itself').toBe(0);
          expect(box.top, `${what} is above the screen`).toBeGreaterThanOrEqual(0);
          expect(
            box.bottom,
            `${what} ends ${Math.round(box.bottom)}px down, behind the dock from ${Math.round(box.dock)}px`,
          ).toBeLessThanOrEqual(box.dock);
        };
        await page.goto('chords/drill');
        await clear('Start', page.getByTestId('start-drill'));
        // With inversions the chord has a line more, the tallest round there is.
        await page.getByRole('button', { name: 'Inversions' }).click();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.getByTestId('start-drill').click();
        await clear('Hear it', page.getByRole('button', { name: 'Hear it' }));
        for (let i = 0; i < 10; i++) {
          await clear("the chord's words", page.getByTestId('drill-hint'));
          await page.getByRole('button', { name: 'Skip' }).click();
        }
        await clear('Go again', page.getByRole('button', { name: 'Go again' }));
      });
    });
  }
});

test.describe('Long chord symbols', () => {
  for (const [name, use] of [
    ['a 1366x768 laptop', { viewport: { width: 1366, height: 768 } }],
    [
      'an iPad held upright',
      { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true },
    ],
    ['a phone', { viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true }],
  ] as const) {
    test.describe(`on ${name}`, () => {
      test.use(use);
      test.beforeEach(({ browserName: _ }, info) => {
        test.skip(info.project.name !== 'desktop', 'the size is set here; once is enough');
      });

      test('are never cut in a crowded bar, and keep their order', async ({ page }) => {
        const chart = {
          kind: 'chart',
          id: 'long-symbols',
          title: 'Long symbols',
          source: { kind: 'user' },
          updated: '2026-01-01T00:00:00.000Z',
          chart: {
            key: { tonic: 'F#', mode: 'minor' },
            tempo: 84,
            meter: { beats: 4, unit: 4 },
            sections: [
              {
                id: 'a',
                label: 'Verse',
                type: 'verse',
                repeat: 1,
                bars: [
                  'F#m7b5/C# Bbmaj7#11/D G#dim7/B C#7b9#11/E#',
                  'Bbmaj7#11/D . . C#7sus4',
                  'C',
                ],
              },
            ],
            form: ['a'],
          },
          view: {
            transpose: 0,
            simplify: 'original',
            style: 'triad-root',
            showFunction: true,
            showLyrics: true,
          },
        };
        await page.goto('songs');
        await page.getByTestId('import-file').setInputFiles({
          name: 'long-symbols.json',
          mimeType: 'application/json',
          buffer: Buffer.from(
            JSON.stringify({
              format: 'inharmonia',
              version: 3,
              exportedAt: '2026-01-01T00:00:00.000Z',
              items: [chart],
            }),
          ),
        });
        await page.getByTestId('import-confirm').click();
        await page.getByRole('link', { name: /Long symbols/ }).click();
        const bars = page.locator('[data-score-view] [data-bar]');
        await expect(bars).toHaveCount(3);
        await page.evaluate(() => document.fonts.ready);

        /** Each chord's text against its own box and its bar, and where it sits. */
        const chords = () =>
          bars.evaluateAll((all) =>
            all.flatMap((bar) =>
              [...bar.querySelectorAll<HTMLElement>('[class*="_chord_"]')].map((chord) => {
                const range = document.createRange();
                range.selectNodeContents(chord);
                const text = Math.max(...[...range.getClientRects()].map((r) => r.right));
                const box = chord.getBoundingClientRect();
                return {
                  bar: Number((bar as HTMLElement).dataset.bar),
                  symbol: chord.firstElementChild!.textContent,
                  cut: text > box.right + 1.5 || text > bar.getBoundingClientRect().right,
                  left: box.left,
                  top: box.top,
                };
              }),
            ),
          );
        const placed = await chords();
        expect(placed.filter((c) => c.cut)).toEqual([]);
        const first = placed.filter((c) => c.bar === 0);
        expect(first.map((c) => c.symbol)).toEqual([
          'F♯m7♭5/C♯',
          'B♭maj7♯11/D',
          'G♯dim7/B',
          'C♯7♭9♯11/E♯',
        ]);
        for (const [i, c] of first.entries()) {
          const before = first[i - 1];
          if (before)
            expect(c.top > before.top || (c.top === before.top && c.left > before.left)).toBe(true);
        }

        // The practice target's ring moves no chord to another line.
        const tops = (list: typeof placed) => list.map((c) => Math.round(c.top - list[0]!.top));
        await page.getByRole('radio', { name: 'Practice' }).click();
        await expect(page.locator('[data-score-view] [data-state="target"]')).toHaveCount(1);
        expect(tops(await chords())).toEqual(tops(placed));
      });
    });
  }
});
