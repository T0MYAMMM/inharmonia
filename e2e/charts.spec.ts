import { expect, test, type Page } from '@playwright/test';

// An invented chord sheet: made-up chords, placeholder lyric text, and one chord to fix.
const SHEET = [
  '[Intro]',
  'C   G   Am   F',
  '',
  'Bait:',
  'C      G      Am     Hx',
  'la la la lyric line here',
  'la la la la',
  '',
  'Reff 2x',
  'F    G    C    Am',
  'lyric line here la la',
  '',
  '[Reff]',
].join('\n');

async function readDownload(page: Page, click: () => Promise<void>) {
  const download = page.waitForEvent('download');
  await click();
  const file = await download;
  const stream = await file.createReadStream();
  let text = '';
  for await (const chunk of stream) text += chunk;
  return { name: file.suggestedFilename(), text };
}

test.describe('chord charts', () => {
  test('paste a sheet, fix it, save it, and see it again after a reload', async ({ page }) => {
    await page.goto('songs');
    await page.getByTestId('new-chart').click();
    await expect(page.getByRole('heading', { name: 'New chord chart', level: 1 })).toBeVisible();
    await page.getByTestId('chart-title').fill('Practice chart');
    await page.getByTestId('paste-text').fill(SHEET);
    await page.getByTestId('paste-read').click();

    await expect(page.getByTestId('lyrics-notice')).toHaveText(
      'Lyrics removed from 3 lines. Only chords and section names are kept. 1 chord could not be read: fix it in the grid before saving.',
    );
    const review = page.getByTestId('paste-review');
    await expect(review.getByRole('row').filter({ hasText: 'Lyrics removed' })).toHaveCount(3);
    await expect(review).toContainText('Section: Reff ×2');
    await expect(review).toContainText("Can't read: Hx");
    // Read the lines with words one chord a bar, as typed.
    for (const n of [5, 10])
      await page
        .getByRole('radiogroup', { name: `Bar lengths, line ${n}` })
        .getByRole('radio', { name: '1 a bar' })
        .click();
    await expect(page.getByTestId('estimate-note')).toHaveCount(0);
    await page.getByTestId('paste-use').click();

    await expect(page.getByTestId('chart-issues')).toContainText(
      'Bait, bar 4: "Hx" is not a chord',
    );
    await expect(page.getByTestId('chart-save')).toBeDisabled();
    await page.getByTestId('bar-1-3').click();
    await page.getByTestId('bar-editor').getByTestId('chord-input-0').fill('F');
    await expect(page.getByTestId('chart-issues')).toHaveCount(0);
    await expect(page.getByTestId('key-suggestion')).toContainText('C major');
    await expect(page.getByTestId('form').getByRole('listitem')).toHaveText([
      /Intro/,
      /Bait/,
      /Reff ×2/,
      /Reff ×2/,
    ]);
    await page.getByTestId('chart-notes').fill('Slow down in the last chorus.');
    await page.getByTestId('chart-save').click();

    await expect(page.getByRole('heading', { name: 'Practice chart', level: 1 })).toBeVisible();
    await expect(page.getByText('Private', { exact: true })).toBeVisible();
    await expect(page.getByText('C major, 4/4, 24 bars, 80 bpm')).toBeVisible();
    await expect(page.getByTestId('chart-notes-view')).toHaveText('Slow down in the last chorus.');
    await expect(page.getByRole('heading', { name: 'Bait', level: 2 })).toBeVisible();
    await page.getByRole('button', { name: 'Show function' }).click();
    await expect(page.locator('[data-bar="2"]')).toContainText('vi');

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Practice chart', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show function' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // The export is readable, keeps the view, and has no lyric text in it.
    const { name, text } = await readDownload(page, async () => {
      await page.getByTestId('export-menu').click();
      await page.getByTestId('export-download').click();
    });
    expect(name).toBe('inharmonia-chart-practice-chart.json');
    const doc = JSON.parse(text);
    expect(
      doc.items[0].chart.sections.map((s: { label: string; bars: string[] }) => [
        s.label,
        s.bars.join(' | '),
      ]),
    ).toEqual([
      ['Intro', 'C | G | Am | F'],
      ['Bait', 'C | G | Am | F'],
      ['Reff', 'F | G | C | Am'],
    ]);
    expect(doc.items[0].view).toMatchObject({ showFunction: true });
    expect(text).not.toMatch(/la la|lyric/);

    // Paste it back as JSON and keep both.
    await page.goto('songs');
    await page.getByTestId('import-paste').click();
    await page.getByTestId('import-text').fill(text);
    await page.getByTestId('import-read').click();
    const preview = page.getByTestId('import-preview');
    await expect(preview.getByTestId('import-summary')).toHaveText(
      '1 item in this file: 0 new, 1 already here.',
    );
    await preview.getByTestId('import-choice-1').selectOption('copy');
    await preview.getByTestId('import-confirm').click();
    await expect(page.getByTestId('import-result')).toHaveText('Imported: 1 added.');
    await expect(
      page.getByTestId('my-songs').getByRole('link', { name: /Practice chart/ }),
    ).toHaveCount(2);
  });

  test('keep lyrics when pasting: kept on this device, and unticked every time', async ({
    page,
  }) => {
    await page.goto('songs/charts/new');
    const keep = page.getByRole('checkbox', { name: 'Keep lyrics' });
    await expect(keep).not.toBeChecked();
    await page.getByTestId('paste-text').fill(SHEET);
    await keep.check();
    await page.getByTestId('paste-read').click();
    await expect(page.getByTestId('lyrics-notice')).toHaveText(
      'Lyrics kept from 2 lines, on this device only. 1 line left out: lyrics are kept only right under their chords. 1 chord could not be read: fix it in the grid before saving.',
    );
    const review = page.getByTestId('paste-review');
    // The words go on the bar where they start, in the bars estimated from them.
    await expect(review.getByRole('row').filter({ hasText: 'Lyrics kept' })).toHaveText([
      /la la la lyric line here\s*Lyrics kept: la la la lyric \| line here/,
      /lyric line here la la\s*Lyrics kept: lyric line here \| la la/,
    ]);
    await expect(review.getByRole('row').filter({ hasText: 'Left out' })).toHaveText(
      /la la la la\s*Left out: no chords right above it/,
    );
    // Unticked, it reads as it always has.
    await keep.uncheck();
    await expect(page.getByTestId('lyrics-notice')).toHaveText(
      /^Lyrics removed from 3 lines\. Only chords and section names are kept\./,
    );
    // Back to the text and out: the next paste starts unticked.
    await page.getByRole('button', { name: 'Back to the text' }).click();
    await keep.check();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByTestId('paste-open').click();
    await expect(page.getByRole('checkbox', { name: 'Keep lyrics' })).not.toBeChecked();
  });

  test('type lyrics bar by bar; they are saved with the chart', async ({ page }) => {
    await page.goto('songs/charts/new');
    await expect(
      page.getByText('Lyrics are kept only if you ask, and only on this device.'),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByTestId('chart-title').fill('Typed words');
    await page.getByTestId('add-section').selectOption('Verse');
    await page.getByTestId('edit-text-0').click();
    await page.getByTestId('bars-text').fill('| C | G | Am | F |');
    await page.getByTestId('bars-apply').click();
    // A new section opens on its first bar.
    await expect(page.getByTestId('bar-0-0')).toHaveAttribute('aria-pressed', 'true');
    const lyrics = page.getByRole('textbox', { name: 'Lyrics' });
    await lyrics.fill('lanterns on the water');
    await lyrics.press('Enter');
    await expect(page.getByTestId('bar-0-1')).toHaveAttribute('aria-pressed', 'true');
    await expect(lyrics).toBeFocused();
    await page.keyboard.type('slow boats');
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Typed words', level: 1 })).toBeVisible();

    await page.getByRole('link', { name: 'Edit' }).click();
    await expect(page.getByTestId('bar-0-0')).toContainText('lanterns on the water');
    await expect(page.getByTestId('bar-0-1')).toContainText('slow boats');
    await expect(page.getByTestId('bar-0-2').getByTestId('bar-lyric')).toHaveCount(0);
  });

  test('a section played 8 times is shown once, and follows the time that is playing', async ({
    page,
  }) => {
    await page.goto('songs/charts/new');
    await page.getByTestId('chart-title').fill('Eight times round');
    await page.getByTestId('paste-text').fill('[Verse]\n| Am | G |\n\n[Reff] 8x\n| C | F |');
    await page.getByTestId('paste-read').click();
    await page.getByTestId('paste-use').click();
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Reff ×8' })).toBeVisible();
    await expect(page.locator('[data-bar]')).toHaveCount(4);

    // From its second bar into the second time: the same two cards are now bars 5 and 6.
    await page.locator('[data-bar="3"]').click();
    await expect(page.getByTestId('section-time')).toHaveText('time 1 of 8');
    await expect(page.getByTestId('section-time')).toHaveText('time 2 of 8', { timeout: 10_000 });
    await expect(page.locator('[data-bar][aria-current="true"]')).toContainText('of 18, ');
    await expect(page.locator('[data-bar]')).toHaveCount(4);
    await page.screenshot({ path: test.info().outputPath('repeat.png') });
  });

  test('lyrics sit under their bars and follow the playing bar; Show lyrics is kept', async ({
    page,
  }) => {
    await page.goto('songs/charts/new');
    await page.getByTestId('chart-title').fill('Harbour words');
    await page
      .getByTestId('paste-text')
      .fill(
        [
          '[Verse]',
          'C          G          Am         F',
          'lanterns on the water slow boats coming home',
        ].join('\n'),
      );
    await page.getByTestId('keep-lyrics').check();
    await page.getByTestId('paste-read').click();
    await page
      .getByRole('radiogroup', { name: 'Bar lengths, line 2' })
      .getByRole('radio', { name: '1 a bar' })
      .click();
    await page.getByTestId('paste-use').click();
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Harbour words', level: 1 })).toBeVisible();

    const show = page.getByRole('button', { name: 'Show lyrics' });
    await expect(show).toHaveAttribute('aria-pressed', 'true');
    const score = page.locator('[data-score-view]');
    await expect(score.getByTestId('bar-lyric')).toHaveText([
      'lanterns on',
      'the water',
      'slow boats',
      'coming home',
    ]);
    // Play from bar 2: its words are in the playing bar, and they move on with it.
    await page.locator('[data-bar="1"]').click();
    await expect(page.locator('[data-bar][aria-current="true"]')).toContainText('the water');
    await expect(page.locator('[data-bar="2"]')).toHaveAttribute('aria-current', 'true', {
      timeout: 8000,
    });
    await expect(page.locator('[data-bar][aria-current="true"]')).toContainText('slow boats');
    await page.getByTestId('play').click();

    await show.click();
    await expect(score.getByTestId('bar-lyric')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Show lyrics' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await expect(score.getByTestId('bar-lyric')).toHaveCount(0);
  });

  test('a chart without lyrics has no Show lyrics', async ({ page }) => {
    await page.goto('songs/charts/new');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByTestId('chart-title').fill('No words');
    await page.getByTestId('add-section').selectOption('Verse');
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('button', { name: 'Show function' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Show lyrics' })).toHaveCount(0);
  });

  test('lyrics with markup in them stay text', async ({ page }) => {
    const markup = '<img src=x onerror="window.pwned=1">';
    await page.goto('songs/charts/new');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByTestId('chart-title').fill('Markup words');
    await page.getByTestId('add-section').selectOption('Verse');
    await page.getByRole('textbox', { name: 'Lyrics' }).fill(markup);
    await expect(page.getByTestId('bar-0-0')).toContainText(markup);
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Markup words', level: 1 })).toBeVisible();
    await expect(page.locator('[data-score-view]').getByTestId('bar-lyric')).toHaveText(markup);
    expect(await page.evaluate(() => (window as unknown as { pwned?: number }).pwned)).toBe(
      undefined,
    );
    await expect(page.locator('main img')).toHaveCount(0);
  });

  test('pasted N.C. lines, Ebadd11 and B7sus2 show and play', async ({ page }) => {
    const lit = () =>
      page.$$eval('[data-layers~="lh"]', (els) =>
        [...new Set(els.map((e) => Number((e as HTMLElement).dataset.midi) % 12))].sort(
          (a, b) => a - b,
        ),
      );
    await page.goto('songs/charts/new');
    await page.getByTestId('chart-title').fill('Quiet start');
    await page
      .getByTestId('paste-text')
      .fill(
        [
          '[Intro]',
          '| N.C. |',
          '[Verse]',
          '| Ebadd11 | B7sus2 |',
          '[Outro]',
          'N.C.',
          'la la la',
        ].join('\n'),
      );
    await page.getByTestId('paste-read').click();
    // Each silent bar is a bar: only the lyric under the outro's N.C. is dropped.
    await expect(page.getByTestId('lyrics-notice')).toHaveText(
      'Lyrics removed from 1 line. Only chords and section names are kept.',
    );
    const review = page.getByTestId('paste-review');
    await expect(review.locator('[data-kind="bars"]').first()).toContainText('Bars: | N.C. |');
    await expect(review).toContainText('Bars: | E♭add11 | B7sus2 |');
    // The outro's silence lasts as long as its words.
    await expect(review.locator('[data-kind="chords"]')).toContainText('Bars: | N.C. | N.C. |');
    await expect(review.getByRole('row').filter({ hasText: 'Lyrics removed' })).toHaveText(
      /la la la\s*Lyrics removed/,
    );
    await page.getByTestId('paste-use').click();
    await expect(page.getByTestId('chart-issues')).toHaveCount(0);
    await page.getByTestId('chart-key').selectOption('E major');
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Quiet start', level: 1 })).toBeVisible();
    await expect(page.getByText('E major, 4/4, 5 bars, 80 bpm')).toBeVisible();

    await expect(page.locator('[data-bar="0"]')).toContainText('Bar 1 of 5, N.C.');
    await expect(page.locator('[data-bar="1"]')).toContainText('E♭add11');
    await expect(page.locator('[data-bar="2"]')).toContainText('B7sus2');
    await expect(page.locator('[data-bar="3"]')).toContainText('Bar 4 of 5, N.C.');
    await expect(page.locator('[data-bar="4"]')).toContainText('Bar 5 of 5, N.C.');
    await page.getByRole('button', { name: 'Show function' }).click();
    await expect(page.locator('[data-bar="2"]')).toContainText('V7sus2');

    // Played from bar 2: every tone of each chord sounds, then it moves on.
    await page.locator('[data-bar="1"]').click();
    await expect.poll(lit, { timeout: 10_000 }).toEqual([3, 7, 8, 10]); // Eb G Ab Bb
    await expect(page.locator('[data-bar="2"]')).toHaveAttribute('aria-current', 'true', {
      timeout: 10_000,
    });
    await expect.poll(lit, { timeout: 10_000 }).toEqual([1, 6, 9, 11]); // B C# F# A
    await page.getByTestId('play').click();
  });

  test('type bars in chart syntax', async ({ page }) => {
    await page.goto('songs/charts/new');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByTestId('add-section').selectOption('Verse');
    await page.getByTestId('edit-text-0').click();
    await page.getByTestId('bars-text').fill('| C | G/B | Am7 F |\n| C . . G | N.C. | x2');
    await page.getByTestId('bars-apply').click();
    await expect(page.getByTestId('section-0').getByRole('listitem')).toHaveCount(7);
    // A trailing x2 repeats its own line.
    await expect(page.getByTestId('bar-0-4')).toContainText('N.C.');
    await expect(page.getByTestId('bar-0-6')).toContainText('N.C.');
    await page.getByTestId('chart-title').fill('Typed chart');
    await page.getByTestId('chart-save').click();
    await expect(page.getByRole('heading', { name: 'Typed chart', level: 1 })).toBeVisible();
    await expect(page.getByText('C major, 4/4, 7 bars, 80 bpm')).toBeVisible();
  });

  test('pasted bars are estimated from the lyrics, and a line can be read one a bar', async ({
    page,
  }) => {
    await page.goto('songs/charts/new');
    await page.getByTestId('chart-title').fill('Harbour lanterns');
    await page
      .getByTestId('paste-text')
      .fill(
        [
          '[Verse]',
          'C              G',
          'lanterns drift along the harbour wall',
          'Am        F       C       G',
          'slow boats coming home tonight, la la',
        ].join('\n'),
      );
    await page.getByTestId('paste-read').click();
    // The words are read for timing, then dropped.
    await expect(page.getByTestId('lyrics-notice')).toHaveText(
      'Lyrics removed from 2 lines. Only chords and section names are kept.',
    );
    await expect(page.getByTestId('estimate-note')).toHaveText(
      'Bar lengths are estimated from the lyrics. Check them by ear. If every line is twice too long or too short, try Half or Double.',
    );
    const first = page.getByRole('radiogroup', { name: 'Bar lengths, line 2' });
    const second = page.getByRole('radiogroup', { name: 'Bar lengths, line 4' });
    await expect(first.getByRole('radio', { name: 'Estimated' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    // Both lines read at one speed: 2 bars of words each.
    await expect(page.getByTestId('read-2')).toContainText('Bars: | C G | G |');
    await expect(page.getByTestId('read-4')).toContainText('Bars: | Am F C . | G |');
    // Twice too short? Double reads every estimated line twice as long, in one click.
    const lengths = page.getByRole('radiogroup', { name: 'Estimated lengths' });
    await lengths.getByRole('radio', { name: 'Double' }).click();
    await expect(page.getByTestId('read-2')).toContainText('Bars: | C | G | G | G |');
    await expect(page.getByTestId('read-4')).toContainText('Bars: | Am F | F C | G | G |');
    // Nothing reaches sideways, at any width.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    // By keyboard: focus the chosen option, and arrow along to "1 a bar".
    await second.getByRole('radio', { name: 'Estimated' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(second.getByRole('radio', { name: '1 a bar' })).toBeFocused();
    await expect(page.getByTestId('read-4')).toContainText('Bars: | Am | F | C | G |');
    await page.getByTestId('paste-use').click();

    // Doubled, the first line's 4 bars, then the second's one chord a bar.
    await expect(page.getByTestId('section-0').getByRole('listitem')).toHaveCount(8);
    await expect(page.getByTestId('bar-0-0')).toContainText('C');
    await expect(page.getByTestId('bar-0-1')).toContainText('G');
    await expect(page.getByTestId('bar-0-4')).toContainText('Am');
    await page.getByTestId('chart-save').click();
    await expect(page.getByText('C major, 4/4, 8 bars, 80 bpm')).toBeVisible();
  });
});
