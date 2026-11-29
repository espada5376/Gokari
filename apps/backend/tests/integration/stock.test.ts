import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeDb, db } from '../../src/db/knex';
import {
  createAndLoginManager,
  loginAdmin,
  mutate,
  resetDatabase,
  seedInstallation,
  type Session,
} from './helpers';

describe('catalogue, mouvements et alertes', () => {
  let admin: Session;
  let manager: Session;
  let categoryId: string;
  let unitId: string;
  let productId: string;
  let keyCounter = 0;
  const key = () => `test-key-${Date.now()}-${++keyCounter}`;

  const move = (session: Session, body: Record<string, unknown>, idem = key()) =>
    mutate(session, 'post', '/api/v1/movements').set('Idempotency-Key', idem).send(body);

  beforeAll(async () => {
    await resetDatabase();
    await seedInstallation();
    admin = await loginAdmin();
    manager = await createAndLoginManager(admin, 'magasinier');
  });
  afterAll(() => closeDb());

  it('crée une catégorie et une unité personnalisée (ADMIN)', async () => {
    const cat = await mutate(admin, 'post', '/api/v1/categories')
      .send({ name: '  Céréales  ' })
      .expect(201);
    expect(cat.body.data.name).toBe('Céréales');
    categoryId = cat.body.data.id;
    const dup = await mutate(admin, 'post', '/api/v1/categories').send({ name: 'CÉRÉALES' });
    expect(dup.body.error.code).toBe('NAME_TAKEN');
    const unit = await mutate(admin, 'post', '/api/v1/units')
      .send({ name: 'Bidon', symbol: 'bid' })
      .expect(201);
    unitId = unit.body.data.id;
  });

  it('crée un produit à stock nul (GESTIONNAIRE)', async () => {
    const res = await mutate(manager, 'post', '/api/v1/products')
      .send({ name: 'Huile 5 L', sku: 'HUILE-5L', categoryId, unitId, minThreshold: '5' })
      .expect(201);
    productId = res.body.data.id;
    expect(res.body.data.quantity).toBe('0');
    // Seuil 5 et stock 0 : alerte active dès la création.
    expect(res.body.data.hasActiveAlert).toBe(true);
    const dup = await mutate(manager, 'post', '/api/v1/products').send({
      name: 'Autre',
      sku: 'huile-5l',
      categoryId,
      unitId,
    });
    expect(dup.body.error.code).toBe('SKU_TAKEN');
  });

  it('enregistre une entrée puis une sortie et calcule le stock exact', async () => {
    const entry = await move(manager, { productId, type: 'ENTRY', quantity: '10.5' }).expect(201);
    expect(entry.body.data.stockBefore).toBe('0');
    expect(entry.body.data.stockAfter).toBe('10.5');
    const exit = await move(manager, {
      productId,
      type: 'EXIT',
      quantity: '4.25',
      reason: 'Vente',
    }).expect(201);
    expect(exit.body.data.stockAfter).toBe('6.25');
    const product = await manager.agent.get(`/api/v1/products/${productId}`).expect(200);
    expect(product.body.data.quantity).toBe('6.25');
    expect(product.body.data.hasActiveAlert).toBe(false);
  });

  it('refuse une sortie qui rendrait le stock négatif, sans effet', async () => {
    const res = await move(manager, { productId, type: 'EXIT', quantity: '7' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');
    const product = await db()('products').where({ id: productId }).first();
    expect(product.quantity).toBe('6.250');
  });

  it('exige un motif pour un ajustement', async () => {
    const res = await move(manager, { productId, type: 'ADJUSTMENT', quantity: '-1' });
    expect(res.status).toBe(400);
    await move(manager, {
      productId,
      type: 'ADJUSTMENT',
      quantity: '-1.25',
      reason: 'Casse',
    }).expect(201);
  });

  it('est idempotent : même clé et mêmes données => aucun doublon', async () => {
    const idem = key();
    const first = await move(manager, { productId, type: 'ENTRY', quantity: '1' }, idem).expect(
      201,
    );
    const second = await move(manager, { productId, type: 'ENTRY', quantity: '1' }, idem).expect(
      201,
    );
    expect(second.headers['idempotent-replayed']).toBe('true');
    expect(second.body.data.id).toBe(first.body.data.id);
    const reused = await move(manager, { productId, type: 'ENTRY', quantity: '2' }, idem);
    expect(reused.body.error.code).toBe('IDEMPOTENCY_KEY_REUSED');
    const count = await db()('stock_movements').where({ idempotency_key: idem }).count({ n: '*' });
    expect(Number(count[0]!.n)).toBe(1);
  });

  it('exige une clé d’idempotence', async () => {
    const res = await mutate(manager, 'post', '/api/v1/movements').send({
      productId,
      type: 'ENTRY',
      quantity: '1',
    });
    expect(res.body.error.code).toBe('IDEMPOTENCY_KEY_REQUIRED');
  });

  it('sérialise les sorties concurrentes : le stock ne devient jamais négatif', async () => {
    // Stock actuel : 6 ; 8 sorties simultanées de 1 => 6 réussites, 2 refus.
    const before = await db()('products').where({ id: productId }).first();
    expect(before.quantity).toBe('6.000');
    const results = await Promise.all(
      Array.from({ length: 8 }, () => move(manager, { productId, type: 'EXIT', quantity: '1' })),
    );
    const statuses = results.map((r) => r.status).sort();
    expect(statuses.filter((s) => s === 201)).toHaveLength(6);
    expect(statuses.filter((s) => s === 422 || s === 409)).toHaveLength(2);
    const after = await db()('products').where({ id: productId }).first();
    expect(after.quantity).toBe('0.000');
    const chain = await db()('stock_movements')
      .where({ product_id: productId })
      .orderBy('sequence_no');
    for (let i = 1; i < chain.length; i++)
      expect(chain[i].stock_before).toBe(chain[i - 1].stock_after);
  });

  it('crée une alerte unique quand le stock atteint le seuil', async () => {
    const alerts = await manager.agent.get('/api/v1/alerts?status=ACTIVE').expect(200);
    expect(
      alerts.body.data.filter((a: { productId: string }) => a.productId === productId),
    ).toHaveLength(1);
  });

  it('interdit la modification de l’unité après le premier mouvement', async () => {
    const res = await mutate(manager, 'patch', `/api/v1/products/${productId}`).send({ unitId });
    expect(res.status).toBe(200); // même unité : aucun changement
    const pcs = await db()('units').where({ symbol: 'pcs' }).first();
    const change = await mutate(manager, 'patch', `/api/v1/products/${productId}`).send({
      unitId: pcs.id,
    });
    expect(change.body.error.code).toBe('UNIT_LOCKED');
  });

  it('protège les catégories et unités utilisées', async () => {
    expect(
      (await mutate(admin, 'delete', `/api/v1/categories/${categoryId}`)).body.error.code,
    ).toBe('RESOURCE_IN_USE');
    expect(
      (await mutate(admin, 'patch', `/api/v1/units/${unitId}`).send({ symbol: 'bd' })).body.error
        .code,
    ).toBe('UNIT_LOCKED');
    const pcs = await db()('units').where({ symbol: 'pcs' }).first();
    expect((await mutate(admin, 'post', `/api/v1/units/${pcs.id}/disable`)).body.error.code).toBe(
      'UNIT_PREDEFINED',
    );
  });

  it('refuse l’affectation d’une catégorie désactivée', async () => {
    const other = await mutate(admin, 'post', '/api/v1/categories')
      .send({ name: 'Boissons' })
      .expect(201);
    await mutate(admin, 'post', `/api/v1/categories/${other.body.data.id}/disable`).expect(200);
    const res = await mutate(manager, 'patch', `/api/v1/products/${productId}`).send({
      categoryId: other.body.data.id,
    });
    expect(res.body.error.code).toBe('CATEGORY_INACTIVE');
  });

  it('archive (ADMIN) : mouvements interdits, alerte résolue, historique conservé', async () => {
    await mutate(manager, 'post', `/api/v1/products/${productId}/archive`).expect(403);
    await mutate(admin, 'post', `/api/v1/products/${productId}/archive`).expect(200);
    const res = await move(manager, { productId, type: 'ENTRY', quantity: '1' });
    expect(res.body.error.code).toBe('PRODUCT_ARCHIVED');
    const active = await db()('stock_alerts').where({ product_id: productId, status: 'ACTIVE' });
    expect(active).toHaveLength(0);
    const history = await manager.agent.get(`/api/v1/movements?productId=${productId}`).expect(200);
    expect(history.body.meta.totalItems).toBeGreaterThan(5);
    expect((await mutate(admin, 'delete', `/api/v1/products/${productId}`)).body.error.code).toBe(
      'RESOURCE_IN_USE',
    );
  });

  it('fournit les indicateurs du tableau de bord', async () => {
    const res = await manager.agent.get('/api/v1/dashboard').expect(200);
    expect(res.body.data.chart).toHaveLength(7);
    expect(res.body.data.movementsToday).toBeGreaterThan(5);
    expect(res.body.data.activeProducts).toBe(0);
  });

  it('exporte les mouvements en CSV UTF-8 avec BOM et séparateur ;', async () => {
    const res = await manager.agent.get('/api/v1/exports/movements.csv').expect(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text.charCodeAt(0)).toBe(0xfeff);
    expect(res.text.split('\r\n')[0]).toContain('Identifiant;Produit (ID);Nom du produit');
  });

  it('conserve un journal d’audit append-only consultable par l’ADMIN', async () => {
    const res = await admin.agent.get('/api/v1/audit?action=STOCK_MOVEMENT_CREATED').expect(200);
    expect(res.body.meta.totalItems).toBeGreaterThan(5);
    await expect(db()('audit_events').update({ action: 'X' })).rejects.toThrow(/GOKARI_IMMUTABLE/);
  });
});
