import { expect, test } from '@playwright/test';

test.describe('home', () => {
  for (const width of [390, 1280]) {
    test(`renders the design at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/fr');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Tout le doux pour bébé');
      await expect(page.getByRole('link', { name: 'Body croisé en coton bio' })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'no horizontal scroll').toBe(0);

      await page.screenshot({
        path: `docs/screenshots/home-${String(width)}.png`,
        fullPage: true,
        animations: 'disabled',
      });
    });
  }

  test('filters the grid from the URL', async ({ page }) => {
    await page.goto('/fr');
    await page
      .getByRole('group', { name: 'Filtrer par catégorie' })
      .getByRole('button', { name: 'Sommeil' })
      .click();

    await expect(page).toHaveURL(/categorie=sommeil/);
    await expect(page.getByRole('heading', { name: 'Sommeil', level: 2 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Gigoteuse Lune 2.5 TOG' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Body croisé en coton bio' })).toBeHidden();

    await page.getByRole('button', { name: /3–6 mois/ }).click();
    await expect(page.getByRole('heading', { name: 'Sommeil · 3–6 mois' })).toBeVisible();
  });

  test('adds to the cart, with and without a size choice', async ({ page }) => {
    await page.goto('/fr');

    await page.getByRole('button', { name: 'Ajouter Doudou lapin Câlin au panier' }).click();
    const toasts = page.getByRole('region', { name: /Notifications/ });
    await expect(toasts.getByText('Doudou lapin Câlin est dans votre panier')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ouvrir le panier, 1 article' })).toBeVisible();

    await page
      .getByRole('button', { name: 'Choisir la taille de Body croisé en coton bio' })
      .click();
    const picker = page.getByRole('dialog', { name: 'Body croisé en coton bio : quelle taille ?' });
    await picker.getByRole('button', { name: /50\/56/ }).click();
    await expect(page.getByRole('button', { name: 'Ouvrir le panier, 2 articles' })).toBeVisible();

    await page.getByRole('button', { name: 'Ouvrir le panier, 2 articles' }).click();
    const cart = page.getByRole('dialog', { name: 'Votre panier' });
    await expect(cart.getByText('Taille 50/56')).toBeVisible();
    await expect(cart.getByText('Plus que CHF 26.10 pour la livraison offerte')).toBeVisible();

    await cart
      .getByRole('group', { name: 'Quantité de Doudou lapin Câlin' })
      .getByRole('button', { name: 'Ajouter un' })
      .click();
    await expect(cart.getByText('Bravo, la livraison est offerte !')).toBeVisible();
    await expect(cart.getByText('CHF 82.90')).toBeVisible();

    await cart.getByRole('button', { name: 'Retirer Body croisé en coton bio' }).click();
    await expect(cart.getByText('Taille 50/56')).toBeHidden();
  });
});
