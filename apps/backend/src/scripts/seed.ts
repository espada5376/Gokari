/**
 * Données de démonstration fictives et reproductibles (registre 13.2).
 * - local, test et préproduction uniquement : refus explicite en production ;
 * - exécutable plusieurs fois sans doublon (SKU DEMO-*, clés d'idempotence fixes) ;
 * - ne crée AUCUN compte : le premier ADMIN provient de la procédure admin:init.
 */
import { closeDb, db } from '../db/knex';
import { createMovement } from '../modules/movements/service';
import { recalcAlert } from '../modules/alerts/service';
import type { SessionUser } from '../types';

const CATEGORIES = [
  { name: 'Céréales et féculents', description: 'Riz, maïs, farine (données de démonstration)' },
  { name: 'Huiles et condiments', description: 'Données de démonstration' },
  { name: 'Boissons', description: 'Données de démonstration' },
  { name: 'Hygiène', description: 'Données de démonstration' },
];

const PRODUCTS = [
  {
    sku: 'DEMO-RIZ-25',
    name: 'Riz parfumé 25 kg',
    category: 0,
    unit: 'sac',
    threshold: '10',
    entries: ['40'],
    exits: ['12', '6'],
  },
  {
    sku: 'DEMO-MAIS-50',
    name: 'Maïs grain 50 kg',
    category: 0,
    unit: 'sac',
    threshold: '5',
    entries: ['8'],
    exits: ['4'],
  },
  {
    sku: 'DEMO-HUILE-5L',
    name: 'Huile végétale 5 L',
    category: 1,
    unit: 'bid',
    threshold: '6',
    entries: ['20'],
    exits: ['9.5'],
  },
  {
    sku: 'DEMO-EAU-1-5',
    name: 'Eau minérale 1,5 L (pack de 6)',
    category: 2,
    unit: 'ctn',
    threshold: '15',
    entries: ['60'],
    exits: ['22', '18'],
  },
  {
    sku: 'DEMO-SAVON',
    name: 'Savon de ménage',
    category: 3,
    unit: 'pcs',
    threshold: '50',
    entries: ['200'],
    exits: ['75'],
  },
  {
    sku: 'DEMO-SUCRE',
    name: 'Sucre en poudre',
    category: 0,
    unit: 'kg',
    threshold: '25',
    entries: ['30.5'],
    exits: ['30.5'],
  },
];

async function main() {
  if (process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production') {
    throw new Error('Le seed de démonstration est interdit en production.');
  }
  const knex = db();
  const adminRow = await knex('users').where({ role: 'ADMIN' }).first();
  if (!adminRow) throw new Error('Initialisez d’abord l’installation (npm run admin:init).');
  const admin: SessionUser = {
    id: adminRow.id,
    username: adminRow.username,
    fullName: adminRow.full_name,
    role: 'ADMIN',
    status: 'ACTIVE',
    mfaEnabled: adminRow.mfa_enabled,
    mustChangePassword: adminRow.must_change_password,
  };
  const ctx = { correlationId: 'seed-demo', ip: null, userAgent: 'seed' };

  await knex.transaction(async (trx) => {
    const categoryIds: string[] = [];
    for (const c of CATEGORIES) {
      const found = await trx('categories').whereRaw('lower(name) = lower(?)', [c.name]).first();
      if (found) categoryIds.push(found.id);
      else {
        const [row] = await trx('categories')
          .insert({ ...c, created_by: admin.id })
          .returning('id');
        categoryIds.push(row.id);
      }
    }
    if (!(await trx('units').whereRaw('lower(symbol) = ?', ['bid']).first())) {
      await trx('units').insert({
        name: 'Bidon',
        symbol: 'bid',
        unit_type: 'CUSTOM',
        created_by: admin.id,
      });
    }
    let created = 0;
    for (const p of PRODUCTS) {
      if (await trx('sku_registry').where({ sku_normalized: p.sku.toLowerCase() }).first())
        continue;
      const unit = await trx('units').whereRaw('lower(symbol) = lower(?)', [p.unit]).first();
      const [product] = await trx('sku_registry')
        .insert({
          sku_normalized: p.sku.toLowerCase(),
          sku: p.sku,
          product_id: trx.raw('gen_random_uuid()'),
        })
        .returning('product_id');
      await trx('products').insert({
        id: product.product_id,
        name: p.name,
        sku: p.sku,
        sku_normalized: p.sku.toLowerCase(),
        category_id: categoryIds[p.category],
        unit_id: unit.id,
        min_threshold: p.threshold,
        created_by: admin.id,
        description: 'Produit fictif de démonstration',
      });
      await recalcAlert(trx, ctx, product.product_id, { operation: 'SEED' });
      let n = 0;
      for (const q of p.entries) {
        await createMovement(
          trx,
          ctx,
          admin,
          {
            productId: product.product_id,
            type: 'ENTRY',
            quantity: q,
            reason: 'Stock initial (démonstration)',
          },
          `seed-${p.sku}-${++n}`,
        );
      }
      for (const q of p.exits) {
        await createMovement(
          trx,
          ctx,
          admin,
          {
            productId: product.product_id,
            type: 'EXIT',
            quantity: q,
            reason: 'Vente (démonstration)',
          },
          `seed-${p.sku}-${++n}`,
        );
      }
      created++;
    }
    console.log(`Seed terminé : ${created} produit(s) de démonstration créé(s).`);
  });
}

main()
  .catch((err) => {
    console.error(`Échec du seed : ${(err as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
