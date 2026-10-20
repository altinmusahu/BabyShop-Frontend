import { expect, test, type Page } from '@playwright/test';

const DEMO = { email: 'sara.meier@exemple.ch', password: 'petitbonheur' };

/** Every page the guest can open, with the heading it should show. */
const guestPages: [string, RegExp][] = [
  ['/fr/c/vetements', /Vêtements/],
  ['/fr/c/vetements?age=0-3&taille=50/56&tri=prix-asc', /Vêtements/],
  ['/fr/p/body-croise', /Body croisé en coton bio/],
  ['/fr/recherche?q=gigoteuse', /Que cherchez-vous/],
  ['/fr/guide-des-tailles', /Guide des tailles/],
  ['/fr/panier', /Votre panier/],
  ['/fr/connexion', /Connexion/],
  ['/fr/inscription', /Créer un compte/],
  ['/fr/mot-de-passe-oublie', /Mot de passe oublié/],
  ['/fr/suivi', /Où en est mon colis/],
  ['/fr/liste', /La liste qui fait plaisir/],
  ['/fr/liste/sara-luca', /La liste de Sara & Luca/],
  ['/fr/aide', /Comment pouvons-nous aider/],
  ['/fr/aide/contact', /On est là pour vous/],
  ['/fr/aide/livraison-retours', /Livraison & retours/],
  ['/fr/journal', /Des conseils calmes/],
  ['/fr/journal/quel-tog-choisir', /Quel TOG choisir/],
  ['/fr/a-propos', /Nous aidons les parents/],
  ['/fr/informations-legales/cgv', /Informations légales/],
  ['/fr/page-inconnue', /perdue comme une chaussette/],
  ['/de/c/sommeil', /Schlafen/],
  ['/en/aide', /How can we help/],
];

/** The signed-in customer's pages. */
const accountPages: [string, RegExp][] = [
  ['/fr/compte', /Bonjour Sara/],
  ['/fr/compte/commandes', /Mes commandes/],
  ['/fr/compte/commandes/10248', /Commande BB-10248/],
  ['/fr/compte/commandes/10187/retour', /Retourner un article/],
  ['/fr/compte/retours', /Retours/],
  ['/fr/compte/favoris', /Mes favoris/],
  ['/fr/compte/adresses', /Mes adresses/],
  ['/fr/compte/profil', /Profil & enfants/],
  ['/fr/suivi/10248', /Livraison/],
];

/** Fails the test on any uncaught error or console error (React warnings, failed schemas…). */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function signIn(page: Page) {
  await page.goto('/fr/connexion');
  await page.getByLabel('Adresse e-mail').fill(DEMO.email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(DEMO.password);
  await page.getByRole('button', { name: 'Me connecter' }).click();
  await expect(page).toHaveURL(/\/fr\/compte$/);
}

test.describe('every page renders', () => {
  for (const [path, heading] of guestPages) {
    test(`guest ${path}`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
      expect(errors).toEqual([]);
    });
  }

  test('search: results, and kind help when nothing matches', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/fr/recherche?q=gigoteuse');
    await expect(page.getByRole('heading', { name: /résultats pour « gigoteuse »/ })).toBeVisible();
    await page.goto('/fr/recherche?q=pousette');
    await expect(
      page.getByRole('heading', { name: 'Rien trouvé pour « pousette »' }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'poussette' }).click();
    await expect(page.getByRole('link', { name: 'Poussette citadine Compacte' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('account pages, signed in', async ({ page }) => {
    const errors = watchErrors(page);
    await signIn(page);
    for (const [path, heading] of accountPages) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }), path).toContainText(heading);
    }
    expect(errors).toEqual([]);
  });

  test('account pages send guests to sign in, then back', async ({ page }) => {
    await page.goto('/fr/compte/favoris');
    await expect(page).toHaveURL(/\/fr\/connexion\?retour=%2Ffr%2Fcompte%2Ffavoris/);
    await page.getByLabel('Adresse e-mail').fill(DEMO.email);
    await page.getByLabel('Mot de passe', { exact: true }).fill(DEMO.password);
    await page.getByRole('button', { name: 'Me connecter' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mes favoris');
  });
});
