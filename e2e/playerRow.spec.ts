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
