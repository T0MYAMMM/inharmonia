import { expect, test, type Page } from '@playwright/test';

const SONG = 'songs/ode-to-joy-easy';
const PROGRESSION = 'progressions/ii-v-i';

/** Rows of bars that fit whole between the pinned row and the keyboard dock. */
const rowsInView = (page: Page) =>
  page.evaluate(() => {
    const height = (s: string) => document.querySelector(s)!.getBoundingClientRect().height;
    const room = window.innerHeight - height('[data-dock]') - height('[data-sticky-panel]');
    const rows = new Map<number, number>();
    for (const bar of document.querySelectorAll('[data-bar]')) {
      const r = bar.getBoundingClientRect();
      const top = Math.round(r.top);
      rows.set(top, Math.max(rows.get(top) ?? 0, r.bottom));
    }
    const all = [...rows].sort((a, b) => a[0] - b[0]);
    return Math.max(
      ...all.map(([top], i) => all.slice(i).filter(([, e]) => e - top <= room).length),
    );
  });

for (const [name, use] of [
  ['a 1366x768 laptop', { viewport: { width: 1366, height: 768 } }],
  [
    'an iPad held sideways',
    { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true },
  ],
  [
    'an iPad mini upright',
    { viewport: { width: 744, height: 1133 }, hasTouch: true, isMobile: true },
  ],
] as const) {
  test.describe(`The pinned row on ${name}`, () => {
    test.use(use);
    // eslint-disable-next-line no-empty-pattern
    test.beforeEach(({}, info) => {
      test.skip(info.project.name !== 'desktop', 'the size is set here; once is enough');
    });

    test('the first bars are in the first screen, and falling notes leave Play in it', async ({
      page,
    }) => {
      const top = (s: string) =>
        page
          .locator(s)
          .first()
          .evaluate((el) => el.getBoundingClientRect().top);
      for (const route of [SONG, PROGRESSION]) {
        await page.goto(route);
        await expect(page.getByTestId('play')).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        // Far enough to read the bar's number and its chords.
        expect((await top('[data-dock]')) - (await top('[data-bar="0"]'))).toBeGreaterThan(45);
      }
      await page.goto(SONG);
      await page.getByRole('radio', { name: 'Falling notes' }).click();
      const roll = page.getByTestId('keyboard-roll');
      const height = () => roll.evaluate((el) => el.getBoundingClientRect().height);
      await page.evaluate(() => window.scrollTo(0, 0));
      const mode = page.getByRole('radiogroup', { name: 'Mode' });
      const modeEnds = await mode.evaluate((el) => el.getBoundingClientRect().bottom);
      expect(modeEnds).toBeLessThanOrEqual(await top('[data-dock]'));
      const before = await height();
      await page.getByTestId('focus-mode').click();
      expect(await height()).toBeGreaterThan(before + 40);
      // The views stay in reach above it.
      const views = page.getByRole('radiogroup', { name: 'Score view' });
      const viewsEnd = await views.evaluate((el) => el.getBoundingClientRect().bottom);
      expect(viewsEnd).toBeLessThanOrEqual(await top('[data-dock]'));
    });

    for (const route of [SONG, PROGRESSION]) {
      test(`${route}: one row in every mode, and two rows of bars or more`, async ({ page }) => {
        await page.goto(route);
        const row = page.locator('[data-sticky-panel]');
        const modes = page.getByRole('radiogroup', { name: 'Mode' }).getByRole('radio');
        await expect(modes.first()).toBeVisible();
        for (const mode of await modes.all()) {
          await mode.click();
          const height = await row.evaluate((el) => el.getBoundingClientRect().height);
          expect(height).toBeLessThanOrEqual(76);
          expect(await rowsInView(page)).toBeGreaterThanOrEqual(2);
        }
      });
    }
  });
}

test.describe('Set-up', () => {
  test.skip(({ isMobile }) => isMobile, 'on a phone the set-up is under the row, unpinned');
  test.use({ viewport: { width: 1366, height: 768 } });

  test('scrolls away with the page, and its button brings it back with focus', async ({ page }) => {
    await page.goto(SONG);
    const mode = page.getByRole('radiogroup', { name: 'Mode' });
    await expect(mode).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(mode).not.toBeInViewport();
    await expect(page.getByTestId('play')).toBeInViewport();
    await page.getByTestId('to-set-up').click();
    await expect(mode).toBeInViewport();
    await expect(page.locator('[data-player-setup]')).toBeFocused();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document.querySelector('[data-player-setup]')!.getBoundingClientRect().top -
            document.querySelector('[data-sticky-panel]')!.getBoundingClientRect().bottom,
        ),
      )
      .toBeGreaterThanOrEqual(0);
    // The next stop is the first thing in it.
    await page.keyboard.press('Tab');
    await expect(mode.getByRole('radio', { name: 'Listen' })).toBeFocused();
  });

  test('stays while you use it as the song plays on; the score follows again after', async ({
    page,
  }) => {
    await page.goto(SONG);
    await page.getByRole('slider', { name: 'Tempo' }).press('End');
    const current = page.locator('[data-bar][aria-current="true"]');
    const at = async () => Number(await current.getAttribute('data-bar'));
    const play = page.getByTestId('play');
    await page.locator('[data-bar="15"]').click();
    if ((await play.textContent()) === 'Play') await play.click();
    await expect(play).toHaveText('Pause');
    await page.getByTestId('to-set-up').click();
    const metronome = page.getByRole('button', { name: 'Metronome' });
    await expect(metronome).toBeInViewport();
    const from = await at();
    await expect.poll(at, { timeout: 10_000 }).toBeGreaterThan(from + 1);
    await expect(metronome).toBeInViewport();
    // Using anything else lets go of it.
    await page.getByTestId('status-line').click();
    await expect(metronome).not.toBeInViewport({ timeout: 10_000 });
    await expect(current).toBeInViewport();
  });
});

test.describe('Focus', () => {
  const siteHeader = (page: Page) => page.getByRole('navigation', { name: 'Main' });
  const title = (page: Page) => page.getByRole('heading', { level: 1 });

  test('leaves the row, the score and the keys, in all three views', async ({ page, isMobile }) => {
    await page.goto(SONG);
    const focus = page.getByTestId('focus-mode');
    await expect(focus).toHaveText('Focus');
    await focus.click();
    await expect(focus).toHaveText('Exit focus');
    await expect(focus).toBeFocused();
    await expect(page.getByTestId('focus-said')).toContainText('Focus is on');
    await expect(siteHeader(page)).toBeHidden();
    await expect(title(page)).toBeHidden();
    await expect(page.locator('[data-player-setup]')).toBeHidden();
    for (const view of ['Follow along', 'Falling notes', 'Overview']) {
      await page.getByRole('radio', { name: view }).click();
      await expect(page.getByTestId('play')).toBeInViewport();
      await expect(focus).toBeInViewport();
      await expect(page.getByTestId('keyboard')).toBeVisible();
    }
    // The way out stays in reach, on a phone too.
    await page.evaluate(() => window.scrollTo(0, 900));
    await expect(focus).toBeInViewport({ ratio: 1 });
    const height = await page
      .locator('[data-sticky-panel]')
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBeLessThanOrEqual(isMobile ? 104 : 76);
    await focus.click();
    await expect(siteHeader(page)).toBeVisible();
    await expect(title(page)).toBeVisible();
    await expect(focus).toBeFocused();
  });

  test('leaves the keys as they were', async ({ page }) => {
    await page.goto(SONG);
    await page.getByTestId('toggle-keys').click();
    await page.getByTestId('focus-mode').click();
    await expect(page.getByTestId('keyboard')).toHaveCount(0);
    await page.getByRole('radio', { name: 'Falling notes' }).click();
    await expect(page.getByTestId('keyboard')).toBeVisible(); // the notes land on them
  });

  test('Escape closes an open popover first, then Focus; leaving the page ends it', async ({
    page,
  }) => {
    await page.goto(SONG);
    const focus = page.getByTestId('focus-mode');
    await focus.click();
    await page.getByTestId('input-status').click();
    await expect(page.getByTestId('how-to-play')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('how-to-play')).toBeHidden();
    await expect(focus).toHaveText('Exit focus');
    await page.keyboard.press('Escape');
    await expect(focus).toHaveText('Focus');
    await expect(siteHeader(page)).toBeVisible();

    await page.goto('songs');
    await page.getByRole('link', { name: 'Ode to Joy', exact: true }).click();
    await focus.click();
    await expect(siteHeader(page)).toBeHidden();
    await page.goBack();
    await expect(siteHeader(page)).toBeVisible();
  });

  test('Set-up leaves Focus and goes there', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a phone Exit focus is the way back');
    await page.goto(SONG);
    await page.getByTestId('focus-mode').click();
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.getByTestId('to-set-up').click();
    await expect(page.locator('[data-player-setup]')).toBeFocused();
    await expect(page.getByRole('radiogroup', { name: 'Mode' })).toBeInViewport();
    await expect(page.getByTestId('focus-mode')).toHaveText('Focus');
  });
});
