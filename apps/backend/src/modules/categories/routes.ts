import { Router, type Request } from 'express';
import { ERROR_CODES, catalogStatusSchema, categoryInputSchema, uuidSchema } from '@gokari/shared';
import { db } from '../../db/knex';
import { diff, writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { iso, likePattern, ok, paginated, pagination, parse, queryString } from '../../lib/http';
import { requireAdmin, requireAuth } from '../../middleware/auth';

export const categoriesRouter = Router();

interface CategoryRow {
  id: string;
  name: string;
  description: string | null;
  status: 'ACTIVE' | 'DISABLED';
  created_at: Date;
  updated_at: Date;
  product_count?: string;
}

function serialize(row: CategoryRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    productCount: row.product_count !== undefined ? Number(row.product_count) : undefined,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

const actor = (req: Request) => ({
  type: 'USER' as const,
  userId: req.user!.id,
  label: req.user!.username,
});

categoriesRouter.use(requireAuth());

categoriesRouter.get('/', async (req, res) => {
  const { page, limit, offset } = pagination(req);
  const q = queryString(req, 'q');
  const status = req.query.status ? parse(catalogStatusSchema, req.query.status) : undefined;
  const base = db()('categories as c').modify((qb) => {
    if (q) qb.whereILike('c.name', likePattern(q));
    if (status) qb.where('c.status', status);
  });
  const countRows = await base.clone().count<{ count: string }[]>({ count: '*' });
  const count = countRows[0]?.count ?? '0';
  const rows = await base
    .clone()
    .select('c.*')
    .select(
      db().raw('(SELECT count(*) FROM products p WHERE p.category_id = c.id) AS product_count'),
    )
    .orderBy([{ column: 'c.name' }, { column: 'c.id' }])
    .limit(limit)
    .offset(offset);
  paginated(res, rows.map(serialize), page, limit, Number(count));
});

/** Liste complète des catégories ACTIVE pour les sélecteurs (non paginée). */
categoriesRouter.get('/options', async (_req, res) => {
  const rows = await db()('categories')
    .select('id', 'name')
    .where({ status: 'ACTIVE' })
    .orderBy('name');
  ok(res, rows);
});

categoriesRouter.get('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  const row = await db()('categories').where({ id }).first();
  if (!row) throw errors.notFound('Catégorie introuvable.');
  ok(res, serialize(row));
});

categoriesRouter.post('/', requireAdmin, async (req, res) => {
  req.auditTarget = { action: 'CATEGORY_CREATE', resourceType: 'category' };
  const input = parse(categoryInputSchema, req.body);
  const row = await db().transaction(async (trx) => {
    const [created] = await trx('categories')
      .insert({ name: input.name, description: input.description, created_by: req.user!.id })
      .returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'CATEGORY_CREATED',
      resourceType: 'category',
      resourceId: created.id,
      result: 'SUCCESS',
      details: { name: created.name, description: created.description },
    });
    return created;
  });
  ok(res, serialize(row), 201);
});

categoriesRouter.patch('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'CATEGORY_UPDATE', resourceType: 'category', resourceId: id };
  const input = parse(categoryInputSchema.partial(), req.body);
  const row = await db().transaction(async (trx) => {
    const before = await trx('categories').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Catégorie introuvable.');
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if ('description' in req.body) patch.description = input.description ?? null;
    if (Object.keys(patch).length === 0) return before;
    const [after] = await trx('categories').where({ id }).update(patch).returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'CATEGORY_UPDATED',
      resourceType: 'category',
      resourceId: id,
      result: 'SUCCESS',
      details: diff(
        { name: before.name, description: before.description },
        { name: after.name, description: after.description },
      ),
    });
    return after;
  });
  ok(res, serialize(row));
});

/**
 * Désactivation / réactivation (5.6, 5.7). Le verrou FOR UPDATE sur la catégorie
 * attend la fin des affectations en cours, qui la verrouillent FOR SHARE (5.6.3).
 */
async function setStatus(req: Request, id: string, status: 'ACTIVE' | 'DISABLED') {
  return db().transaction(async (trx) => {
    const before = await trx('categories').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Catégorie introuvable.');
    if (before.status === status) return before;
    const [after] = await trx('categories').where({ id }).update({ status }).returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: status === 'DISABLED' ? 'CATEGORY_DISABLED' : 'CATEGORY_REACTIVATED',
      resourceType: 'category',
      resourceId: id,
      result: 'SUCCESS',
      details: { name: before.name },
    });
    return after;
  });
}

categoriesRouter.post('/:id/disable', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'CATEGORY_DISABLE', resourceType: 'category', resourceId: id };
  ok(res, serialize(await setStatus(req, id, 'DISABLED')));
});

categoriesRouter.post('/:id/enable', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'CATEGORY_REACTIVATE', resourceType: 'category', resourceId: id };
  ok(res, serialize(await setStatus(req, id, 'ACTIVE')));
});

/** Suppression définitive (5.8) : uniquement si la catégorie n'a jamais été associée à un produit. */
categoriesRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'CATEGORY_DELETE', resourceType: 'category', resourceId: id };
  await db().transaction(async (trx) => {
    const row = await trx('categories').where({ id }).forUpdate().first();
    if (!row) throw errors.notFound('Catégorie introuvable.');
    const used = await trx('category_usages').where({ category_id: id }).first();
    if (used) {
      throw errors.conflict(
        ERROR_CODES.RESOURCE_IN_USE,
        'Cette catégorie a déjà été utilisée par un produit : désactivez-la au lieu de la supprimer.',
      );
    }
    await trx('categories').where({ id }).delete();
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'CATEGORY_DELETED',
      resourceType: 'category',
      resourceId: id,
      result: 'SUCCESS',
      details: { id, name: row.name, description: row.description },
    });
  });
  ok(res, { deleted: true });
});
