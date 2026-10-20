import { expect, test } from '@playwright/test';

// Full-page captures of every design-system component, to compare with the brand guide.
// Written to docs/screenshots so changes show up in review.
for (const width of [390, 1280]) {
  test(`styleguide renders at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/fr/styleguide');
    // The dev server compiles this large lazy page on first visit.
    await expect(page.getByRole('heading', { name: 'Foundations' })).toBeVisible({
      timeout: 15_000,
    });
    await page.evaluate(() => document.fonts.ready);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'no horizontal scroll').toBe(0);

    await page.screenshot({
      path: `docs/screenshots/styleguide-${String(width)}.png`,
      fullPage: true,
    });
  });
}

test('/ sends the visitor to their language', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('an unknown page says so in the visitor language', async ({ page }) => {
  await page.goto('/de/gibt-es-nicht');
  await expect(page.getByRole('heading', { name: /verschwunden wie eine Socke/ })).toBeVisible();
});
