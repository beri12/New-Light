import { expect, test } from '@playwright/test';

const LOCALES = [
  { code: 'en', dir: 'ltr', lalibela: 'Lalibela' },
  { code: 'am', dir: 'ltr', lalibela: 'ላሊበላ' },
  { code: 'om', dir: 'ltr', lalibela: 'Laalibalaa' },
  { code: 'ar', dir: 'rtl', lalibela: 'لاليبيلا' },
  { code: 'es', dir: 'ltr', lalibela: 'Lalibela' },
  { code: 'fr', dir: 'ltr', lalibela: 'Lalibela' },
];

for (const locale of LOCALES) {
  test(`${locale.code}: language, direction, translated content and hydration`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && /hydrat/i.test(message.text())) problems.push(message.text());
    });

    // Admin-managed content (a destination) is translated, not only the UI.
    await page.goto(`/${locale.code}/destinations/lalibela`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale.code);
    await expect(page.locator('html')).toHaveAttribute('dir', locale.dir);
    await expect(page.locator('h1')).toHaveText(locale.lalibela);

    // Dates and prices must print the same on the server and in the browser.
    await page.goto(`/${locale.code}/blog`);
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test('alternate language links and canonical URL', async ({ page }) => {
  await page.goto('/fr/tours/danakil-expedition');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/fr\/tours\/danakil-expedition$/);
  for (const code of ['en', 'am', 'om', 'ar', 'es', 'fr', 'x-default']) {
    await expect(page.locator(`link[rel="alternate"][hreflang="${code}"]`)).toHaveCount(1);
  }
});
