import { expect, test } from '@playwright/test';
import { totp } from './totp';

const ADMIN = process.env.E2E_ADMIN_USERNAME ?? 'admin';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD ?? '';
const TOTP_SECRET = process.env.E2E_ADMIN_TOTP_SECRET ?? '';
const run = Date.now().toString(36);

test.skip(!ADMIN_PASSWORD || !TOTP_SECRET, 'Identifiants E2E non fournis');

test('scénario officiel de démonstration', async ({ page, browser }) => {
  // 1. Connexion ADMIN
  await page.goto('/connexion');
  await page.getByLabel('Username').fill(ADMIN);
  await page.getByLabel('Mot de passe').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.getByLabel('Code TOTP').fill(totp(TOTP_SECRET));
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();

  // 2. Création d'un compte GESTIONNAIRE
  await page.goto('/utilisateurs');
  await page.getByRole('button', { name: 'Nouveau gestionnaire' }).click();
  await page.getByLabel('Nom complet').fill('Gestionnaire Démo');
  await page.getByLabel('Username').fill(`demo.${run}`);
  await page.getByRole('button', { name: 'Créer le compte' }).click();
  const temporaryPassword = (await page.locator('code').first().textContent())!.trim();
  await page.getByRole('button', { name: 'J’ai transmis le mot de passe' }).click();

  // 3. Catégorie, 4. Unité personnalisée
  await page.goto('/categories');
  await page.getByRole('button', { name: 'Nouvelle catégorie' }).click();
  await page.getByLabel('Nom').fill(`Démo ${run}`);
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.goto('/unites');
  await page.getByRole('button', { name: 'Nouvelle unité' }).click();
  await page.getByLabel('Nom').fill(`Bidon ${run}`);
  await page.getByLabel('Symbole').fill(`b${run.slice(-5)}`);
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  // 5. Produit
  await page.goto('/produits');
  await page.getByRole('button', { name: 'Nouveau produit' }).click();
  await page.getByLabel('Nom').fill(`Huile démo ${run}`);
  await page.getByLabel('SKU').fill(`DEMO-${run}`);
  await page.getByLabel('Catégorie').selectOption({ label: `Démo ${run}` });
  await page.getByLabel('Unité').selectOption({ label: `Bidon ${run} (b${run.slice(-5)})` });
  await page.getByRole('button', { name: 'Créer le produit' }).click();
  await expect(page.getByRole('heading', { name: `Huile démo ${run}` })).toBeVisible();

  // 6. Entrée, 7. Sortie, 8. Quantité restante
  await page.getByRole('button', { name: 'Mouvement' }).click();
  await page.getByLabel(/Quantité/).fill('20');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Mouvement' }).click();
  await page.getByText('Sortie', { exact: true }).click();
  await page.getByLabel(/Quantité/).fill('7,5');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('12,5', { exact: false }).first()).toBeVisible();

  // 9. Historique des mouvements
  await expect(page.getByRole('cell', { name: 'Sortie' })).toBeVisible();

  // 10. Connexion GESTIONNAIRE, 11. Permissions, 12. Tableau de bord
  const context = await browser.newContext();
  const manager = await context.newPage();
  await manager.goto('/connexion');
  await manager.getByLabel('Username').fill(`demo.${run}`);
  await manager.getByLabel('Mot de passe').fill(temporaryPassword);
  await manager.getByRole('button', { name: 'Se connecter' }).click();
  await manager.getByLabel('Mot de passe actuel').fill(temporaryPassword);
  await manager.getByLabel('Nouveau mot de passe').fill('phrase de passe du gestionnaire demo');
  await manager
    .getByLabel('Confirmer le nouveau mot de passe')
    .fill('phrase de passe du gestionnaire demo');
  await manager.getByRole('button', { name: 'Enregistrer le mot de passe' }).click();
  await expect(manager.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();
  await expect(manager.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0);
  await manager.goto('/utilisateurs');
  await expect(manager.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();
  await context.close();
});
