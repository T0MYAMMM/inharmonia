import { expect, test, type Page } from '@playwright/test';

const SONG = 'songs/ode-to-joy-easy';
const dockHeight = (page: Page) =>
  page.locator('[data-dock]').evaluate((el) => el.getBoundingClientRect().height);

test.describe('Hide keys', () => {
  test('hides the keys, stays hidden after a reload and on other pages, and shows them again', async ({
    page,
  }) => {
    await page.goto(SONG);
    const toggle = page.getByTestId('toggle-keys');
    await expect(toggle).toHaveText('Hide keys');
    await toggle.click();
    await expect(page.getByTestId('keyboard')).toHaveCount(0);
    await expect(toggle).toHaveText('Show keys');
    await expect(toggle).toBeFocused();
    await expect(page.getByTestId('keys-said')).toHaveText('Keys hidden.');
    await expect(page.getByTestId('input-status')).toBeVisible();

    await page.reload();
    await expect(toggle).toHaveText('Show keys');
    await expect(page.getByTestId('keyboard')).toHaveCount(0);
    await page.goto('chords/drill');
    await expect(toggle).toHaveText('Show keys');
    await toggle.click();
    await expect(page.getByTestId('keyboard')).toBeVisible();
  });

  test('falling notes keep their keys, and the choice comes back with the next view', async ({
    page,
  }) => {
    await page.goto(SONG);
    await page.getByTestId('toggle-keys').click();
    await page.getByRole('radio', { name: 'Falling notes' }).click();
    await expect(page.getByTestId('keyboard-roll')).toBeVisible();
    await expect(page.getByTestId('keyboard')).toBeVisible();
    await expect(page.getByTestId('toggle-keys')).toHaveCount(0);
    await page.getByRole('radio', { name: 'Overview' }).click();
    await expect(page.getByTestId('keyboard')).toHaveCount(0);
    await expect(page.getByTestId('toggle-keys')).toHaveText('Show keys');
  });

  test('the Keyboard page and the Studio always show their keys', async ({ page }) => {
    await page.goto(SONG);
    await page.getByTestId('toggle-keys').click();
    await page.goto('keyboard');
    await expect(page.getByTestId('keyboard')).toBeVisible();
    await expect(page.getByTestId('toggle-keys')).toHaveCount(0);
    await page.keyboard.press('b');
    await expect(page.getByTestId('keyboard')).toBeVisible();

    await page.goto('studio');
    await page.getByTestId('studio-new-midi').click();
    await page.getByTestId('midi-keyboard-toggle').click();
    await expect(page.getByTestId('keyboard')).toBeVisible();
    await expect(page.getByTestId('toggle-keys')).toHaveCount(0);

    await page.goto(SONG);
    await expect(page.getByTestId('toggle-keys')).toHaveText('Show keys');
  });

  test('B toggles them, not while typing, and How to play says so', async ({ page, isMobile }) => {
    test.skip(isMobile, 'computer keys');
    await page.goto('chords');
    const board = page.getByTestId('keyboard');
    await expect(board).toBeVisible();
    await page.keyboard.press('b');
    await expect(board).toHaveCount(0);
    await page.keyboard.press('b');
    await expect(board).toBeVisible();
    const field = page.getByRole('textbox', { name: 'Type chords' });
    await field.fill('');
    await field.press('b');
    await expect(field).toHaveValue('b');
    await expect(board).toBeVisible();
    await page.getByTestId('input-status').click();
    await expect(page.getByTestId('how-to-play')).toContainText('B hides the keys on screen');
  });
});

for (const [name, use] of [
  ['a 1366x768 laptop', { viewport: { width: 1366, height: 768 } }],
  [
    'an iPad held sideways',
    { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true },
  ],
] as const) {
  test.describe(`Hide keys on ${name}`, () => {
    test.use(use);
    // eslint-disable-next-line no-empty-pattern
    test.beforeEach(({}, info) => {
      test.skip(info.project.name !== 'desktop', 'the size is set here; once is enough');
    });

    test('leaves one low row, and the score follows into the room it frees', async ({ page }) => {
      await page.goto(SONG);
      await page.getByTestId('toggle-keys').click();
      expect(await dockHeight(page)).toBeLessThanOrEqual(56);
      if ('hasTouch' in use) {
        const box = (await page.getByTestId('toggle-keys').boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
      }

      // A bar far down becomes the current one while the page is at its top.
      await page.locator('[data-bar="21"]').evaluate((el: HTMLElement) => el.click());
      await expect
        .poll(() =>
          page.evaluate(() => {
            const rect = (s: string) => document.querySelector(s)!.getBoundingClientRect();
            const bar = rect('[data-bar="21"]');
            return (
              bar.top >= rect('[data-sticky-panel]').bottom && bar.bottom <= rect('[data-dock]').top
            );
          }),
        )
        .toBe(true);

      // The words of practice stay on that one row.
      await page.getByRole('radio', { name: 'Practice' }).click();
      await page.keyboard.press('z');
      await page.keyboard.press('a');
      await expect(page.getByTestId('dock-feedback')).toContainText('Not quite');
      await expect(page.getByTestId('dock-notice')).toHaveText('', { timeout: 15_000 });
      expect(await dockHeight(page)).toBeLessThanOrEqual(56);
    });
  });
}
