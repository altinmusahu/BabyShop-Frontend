import { expect, test } from '@playwright/test';

test.describe('shopping journeys', () => {
  test('product → cart → checkout → confirmation, as a guest', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    // Product page: colour and size live in the URL.
    await page.goto('/fr/p/body-croise');
    await page.getByRole('button', { name: 'Soleil', exact: true }).click();
    await expect(page).toHaveURL(/couleur=soleil/);
    await page.getByRole('button', { name: /^62/ }).click();
    await page.getByRole('button', { name: 'Ajouter au panier · CHF 24.90' }).click();
    await expect(page.getByRole('button', { name: 'Ouvrir le panier, 1 article' })).toBeVisible();

    // Something over CHF 80, for free delivery. Navigation stays in the app: the mock cart lives in memory.
    await page.getByRole('link', { name: 'Rechercher' }).first().click();
    await page.getByLabel('Rechercher dans la boutique').fill('coffret');
    await page.getByLabel('Rechercher dans la boutique').press('Enter');
    await page.getByRole('link', { name: 'Coffret « Premier jour »' }).first().click();
    await page.getByRole('button', { name: 'Ajouter au panier · CHF 89.00' }).click();
    await expect(page.getByRole('button', { name: 'Ouvrir le panier, 2 articles' })).toBeVisible();

    // Cart page: the promotion code is applied by the API, totals come from it.
    await page.getByRole('button', { name: 'Ouvrir le panier, 2 articles' }).click();
    await page.getByRole('link', { name: 'Voir mon panier' }).click();
    await expect(page.getByText('Bravo, la livraison est offerte !')).toBeVisible();
    await page.getByLabel('Code promo ou carte cadeau').fill('bienvenue');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page.getByText('Code BIENVENUE appliqué')).toBeVisible();
    await expect(page.getByText('CHF 96.81', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Passer commande' }).first().click();

    // Step 2: contact.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vos coordonnées');
    await page.getByRole('button', { name: 'Continuer vers la livraison' }).click();
    await expect(page.getByLabel('Adresse e-mail')).toBeFocused();
    await page.getByLabel('Adresse e-mail').fill('lea.muller@exemple.ch');
    await page.getByLabel('Prénom').fill('Léa');
    await page.getByLabel('Nom', { exact: true }).fill('Müller');
    await page.getByRole('button', { name: 'Continuer vers la livraison' }).click();

    // Step 3: delivery.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Livraison');
    await page.getByLabel('Rue et numéro').fill('Bahnhofstrasse 7');
    await page.getByLabel('NPA').fill('800');
    await page.getByLabel('Localité').fill('Zürich');
    await page.getByRole('radio', { name: /La Poste Priority/ }).check();
    await page.getByRole('button', { name: 'Continuer vers le paiement' }).click();
    await expect(page.getByText('Un code postal suisse a 4 chiffres.')).toBeVisible();
    await page.getByLabel('NPA').fill('8001');
    await page.getByRole('button', { name: 'Continuer vers le paiement' }).click();

    // Step 4: payment.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paiement');
    await expect(page.getByText('Bahnhofstrasse 7, 8001 Zürich', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: /^Payer CHF/ }).click();
    await expect(page.getByText('Merci d’accepter les conditions pour continuer.')).toBeVisible();
    await page.getByRole('checkbox', { name: /J’accepte les conditions/ }).check();
    await page.getByRole('button', { name: /^Payer CHF/ }).click();

    // Confirmation, and the cart is empty again.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Merci Léa, c’est parti !');
    await expect(page.getByText('lea.muller@exemple.ch', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ouvrir le panier' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('category filters live in the URL', async ({ page }) => {
    await page.goto('/fr/c/vetements');
    await expect(page.getByRole('status').filter({ hasText: 'articles' })).toBeVisible();
    // The URL commits in a transition, so click and let the assertion wait.
    await page.getByRole('checkbox', { name: '0–3 mois' }).first().click();
    await expect(page.getByRole('checkbox', { name: '0–3 mois' }).first()).toBeChecked();
    await expect(page).toHaveURL(/age=0-3/);
    await page.getByRole('link', { name: 'Bonnets' }).click();
    await expect(page).toHaveURL(/sous=bonnets/);
    await expect(page.getByRole('link', { name: 'Bonnet naissance côtelé' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Body croisé en coton bio' })).toBeHidden();
    await page.getByRole('button', { name: 'Tout effacer' }).first().click();
    await expect(page).not.toHaveURL(/age=/);
  });

  test('sign up, then the account greets the new customer', async ({ page }) => {
    await page.goto('/fr/inscription');
    await page.getByLabel('Prénom').fill('Noah');
    await page.getByLabel('Nom', { exact: true }).fill('Keller');
    await page.getByLabel('Adresse e-mail').fill(`noah.${String(Date.now())}@exemple.ch`);
    await page.getByLabel('Mot de passe').fill('Petit-bonheur-2026');
    await expect(page.getByText('Excellent mot de passe', { exact: false })).toBeVisible();
    await page.getByLabel('Date prévue d’accouchement').fill('14.02.2027');
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bonjour Noah');
  });
});
