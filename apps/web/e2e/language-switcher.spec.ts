import { expect, test } from '@playwright/test';

const lang = (page: import('@playwright/test').Page) => page.locator('html');

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test.skip(({ isMobile }) => isMobile, 'desktop header menu');

  test('keeps the page, query and scroll position, and remembers the choice', async ({ page, context }) => {
    await page.goto('/en/tours/simien-mountains-trek?ref=e2e');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, 1200));
    await page.waitForTimeout(600);
    const before = await page.evaluate(() => window.scrollY);

    await page.locator('header').getByRole('button', { name: /Language/ }).click();
    await page.getByRole('menuitemradio', { name: /አማርኛ/ }).click();

    await expect(page).toHaveURL(/\/am\/tours\/simien-mountains-trek\?ref=e2e$/);
    await expect(lang(page)).toHaveAttribute('lang', 'am');
    await expect(page.locator('h1')).toHaveText('የሰሜን ተራሮች የእግር ጉዞ');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before * 0.5);

    const cookie = (await context.cookies()).find((c) => c.name === 'NEXT_LOCALE');
    expect(cookie?.value).toBe('am');
    await page.goto('/');
    await expect(page).toHaveURL(/\/am$/);
  });

  test('works from the keyboard and switches to right-to-left', async ({ page }) => {
    await page.goto('/en');
    await page.waitForLoadState('networkidle');
    const trigger = page.locator('header').getByRole('button', { name: /Language/ });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: /English/ })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: /English/ })).toBeFocused();
    await page.keyboard.press('End'); // French
    await page.keyboard.press('ArrowUp'); // Spanish
    await page.keyboard.press('ArrowUp'); // Arabic
    await page.keyboard.press('Enter');
    await expect(lang(page)).toHaveAttribute('dir', 'rtl');
    await expect(page).toHaveURL(/\/ar$/);
  });
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone menu');

  test('every language is reachable from the menu', async ({ page }) => {
    await page.goto('/fr/destinations/lalibela');
    await page.waitForLoadState('networkidle');
    await page.locator('button[aria-controls="mobile-drawer"]').click();
    const drawer = page.locator('#mobile-drawer');
    await drawer.getByRole('group').scrollIntoViewIfNeeded();
    for (const label of ['English', 'አማርኛ', 'Afaan Oromoo', 'العربية', 'Español', 'Français']) {
      await expect(drawer.getByRole('button', { name: label, exact: true })).toBeInViewport();
    }
    await drawer.getByRole('button', { name: 'Afaan Oromoo', exact: true }).click();
    await expect(page).toHaveURL(/\/om\/destinations\/lalibela$/);
    await expect(page.locator('h1')).toHaveText('Laalibalaa');
  });
});
