import { beforeAll, describe, expect, it } from 'vitest';
import { db } from '../../src/db/knex';
import { loginAdmin, mutate, resetDatabase, seedInstallation, type Session } from './helpers';

describe('catégories', () => {
  let admin: Session;
  let categoryId: string;

  beforeAll(async () => {
    await resetDatabase();
    await seedInstallation();
    admin = await loginAdmin();
  });

  it('liste, filtre, propose les options et valide les identifiants', async () => {
    const created = await mutate(admin, 'post', '/api/v1/categories')
      .send({ name: '  Céréales  ', description: 'Produits secs' })
      .expect(201);
    categoryId = created.body.data.id;

    const list = await admin.agent.get('/api/v1/categories?q=céré&status=ACTIVE').expect(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.data[0].name).toBe('Céréales');
    expect(list.body.data[0].productCount).toBe(0);
    expect(
      (await admin.agent.get('/api/v1/categories/options').expect(200)).body.data,
    ).toHaveLength(1);
    expect(
      (await admin.agent.get(`/api/v1/categories/${categoryId}`).expect(200)).body.data.id,
    ).toBe(categoryId);
    await admin.agent.get('/api/v1/categories/not-a-uuid').expect(400);
    await admin.agent.get('/api/v1/categories/00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('crée, met à jour, désactive et réactive avec audit', async () => {
    await mutate(admin, 'post', '/api/v1/categories').send({ name: 'x' }).expect(400);
    const changed = await mutate(admin, 'patch', `/api/v1/categories/${categoryId}`)
      .send({ name: 'Grains', description: null })
      .expect(200);
    expect(changed.body.data.name).toBe('Grains');
    expect(changed.body.data.description).toBeNull();

    await mutate(admin, 'patch', `/api/v1/categories/${categoryId}`).send({}).expect(200);
    await mutate(admin, 'post', `/api/v1/categories/${categoryId}/disable`).send({}).expect(200);
    await mutate(admin, 'post', `/api/v1/categories/${categoryId}/disable`).send({}).expect(200);
    expect(
      (await admin.agent.get('/api/v1/categories/options').expect(200)).body.data,
    ).toHaveLength(0);
    await mutate(admin, 'post', `/api/v1/categories/${categoryId}/enable`).send({}).expect(200);
    await mutate(admin, 'post', `/api/v1/categories/${categoryId}/enable`).send({}).expect(200);
    const auditCount = await db()('audit_events')
      .where({ resource_type: 'category' })
      .count<{ count: string }[]>({ count: '*' });
    expect(Number(auditCount[0]?.count ?? 0)).toBeGreaterThan(0);
  });

  it('supprime une catégorie jamais associée et refuse une catégorie absente', async () => {
    await mutate(admin, 'delete', '/api/v1/categories/00000000-0000-4000-8000-000000000000').expect(
      404,
    );
    await mutate(admin, 'delete', `/api/v1/categories/${categoryId}`).expect(200);
    await expect(db()('categories').where({ id: categoryId }).first()).resolves.toBeUndefined();
  });
});
