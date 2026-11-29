import { randomUUID } from 'node:crypto';
import { Router, type Request } from 'express';
import {
  ERROR_CODES,
  createProductSchema,
  normalizeQuantity,
  productStatusSchema,
  updateProductSchema,
  uuidSchema,
} from '@gokari/shared';
import type { Knex } from 'knex';
import { z } from 'zod';
import { db } from '../../db/knex';
import { diff, writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { iso, likePattern, ok, paginated, pagination, parse, queryString } from '../../lib/http';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { recalcAlert } from '../alerts/service';

export const productsRouter = Router();

const actor = (req: Request) => ({
  type: 'USER' as const,
  userId: req.user!.id,
  label: req.user!.username,
});

const SORTS = {
  name: 'p.name',
  sku: 'p.sku_normalized',
  quantity: 'p.quantity',
  createdAt: 'p.created_at',
} as const;

const listQuerySchema = z.object({
  status: productStatusSchema.optional(),
  categoryId: uuidSchema.optional(),
  stock: z.enum(['low', 'out']).optional(),
  sort: z
    .enum(Object.keys(SORTS) as [keyof typeof SORTS, ...(keyof typeof SORTS)[]])
    .default('name'),
  order: z.enum(['asc', 'desc']).default('asc'),
});

function productQuery(conn: Knex | Knex.Transaction) {
  return conn('products as p')
    .join('categories as c', 'c.id', 'p.category_id')
    .join('units as u', 'u.id', 'p.unit_id')
    .leftJoin('stock_alerts as a', (join) => {
      join.on('a.product_id', '=', 'p.id').andOnVal('a.status', '=', 'ACTIVE');
    })
    .select(
      'p.*',
      'c.name as category_name',
      'c.status as category_status',
      'u.name as unit_name',
      'u.symbol as unit_symbol',
      'u.status as unit_status',
      'a.id as active_alert_id',
    );
}

function serialize(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    description: row.description,
    status: row.status,
    quantity: normalizeQuantity(row.quantity as string | null),
    minThreshold: normalizeQuantity(row.min_threshold as string | null),
    category: { id: row.category_id, name: row.category_name, status: row.category_status },
    unit: {
      id: row.unit_id,
      name: row.unit_name,
      symbol: row.unit_symbol,
      status: row.unit_status,
    },
    hasActiveAlert: Boolean(row.active_alert_id),
    createdAt: iso(row.created_at as Date | string | null),
    updatedAt: iso(row.updated_at as Date | string | null),
  };
}

async function loadProduct(conn: Knex | Knex.Transaction, id: string) {
  const row = await productQuery(conn).where('p.id', id).first();
  if (!row) throw errors.notFound('Produit introuvable.');
  return row;
}

/**
 * Vérifie sous verrou partagé qu'une catégorie est ACTIVE au moment de l'affectation.
 * FOR SHARE bloque une désactivation ou une suppression concurrente jusqu'à la fin
 * de la transaction, sans bloquer d'autres affectations (5.6.3, 5.8.4).
 */
async function lockActiveCategory(trx: Knex.Transaction, id: string) {
  const category = await trx('categories').where({ id }).forShare().first();
  if (!category)
    throw errors.validation([{ field: 'categoryId', message: 'Catégorie introuvable.' }]);
  if (category.status !== 'ACTIVE') {
    throw errors.conflict(
      ERROR_CODES.CATEGORY_INACTIVE,
      'Cette catégorie est désactivée et ne peut pas être sélectionnée.',
    );
  }
  return category;
}

async function lockActiveUnit(trx: Knex.Transaction, id: string) {
  const unit = await trx('units').where({ id }).forShare().first();
  if (!unit) throw errors.validation([{ field: 'unitId', message: 'Unité introuvable.' }]);
  if (unit.status !== 'ACTIVE') {
    throw errors.conflict(
      ERROR_CODES.UNIT_INACTIVE,
      'Cette unité est désactivée et ne peut pas être sélectionnée.',
    );
  }
  return unit;
}

async function hasMovements(trx: Knex.Transaction, productId: string) {
  return Boolean(await trx('stock_movements').where({ product_id: productId }).first('id'));
}

productsRouter.use(requireAuth());

productsRouter.get('/', async (req, res) => {
  const { page, limit, offset } = pagination(req);
  const filters = parse(listQuerySchema, req.query);
  const q = queryString(req, 'q');
  const base = db()('products as p').modify((qb) => {
    if (q)
      qb.where((w) => w.whereILike('p.name', likePattern(q)).orWhereILike('p.sku', likePattern(q)));
    if (filters.status) qb.where('p.status', filters.status);
    if (filters.categoryId) qb.where('p.category_id', filters.categoryId);
    if (filters.stock === 'out') qb.where('p.quantity', 0);
    if (filters.stock === 'low')
      qb.whereNotNull('p.min_threshold').whereRaw('p.quantity <= p.min_threshold');
  });
  const countRows = await base.clone().count<{ count: string }[]>({ count: '*' });
  const count = countRows[0]?.count ?? '0';
  const ids = base.clone().select('p.id');
  const rows = await productQuery(db())
    .whereIn('p.id', ids)
    .orderBy([
      { column: SORTS[filters.sort], order: filters.order },
      { column: 'p.id', order: 'asc' },
    ])
    .limit(limit)
    .offset(offset);
  paginated(res, rows.map(serialize), page, limit, Number(count));
});

productsRouter.get('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  const row = await loadProduct(db(), id);
  const movementCount = await db()('stock_movements')
    .where({ product_id: id })
    .count<{ count: string }[]>({ count: '*' });
  ok(res, { ...serialize(row), movementCount: Number(movementCount[0]?.count ?? 0) });
});

productsRouter.post('/', async (req, res) => {
  req.auditTarget = { action: 'PRODUCT_CREATE', resourceType: 'product' };
  const input = parse(createProductSchema, req.body);
  const id = randomUUID();
  const row = await db().transaction(async (trx) => {
    await lockActiveCategory(trx, input.categoryId);
    await lockActiveUnit(trx, input.unitId);
    // Réservation définitive du SKU (unicité insensible à la casse, 4.4.2).
    await trx('sku_registry').insert({
      sku_normalized: input.sku.toLowerCase(),
      sku: input.sku,
      product_id: id,
    });
    await trx('products').insert({
      id,
      name: input.name,
      sku: input.sku,
      sku_normalized: input.sku.toLowerCase(),
      description: input.description,
      category_id: input.categoryId,
      unit_id: input.unitId,
      min_threshold: input.minThreshold ?? null,
      created_by: req.user!.id,
    });
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PRODUCT_CREATED',
      resourceType: 'product',
      resourceId: id,
      result: 'SUCCESS',
      details: {
        name: input.name,
        sku: input.sku,
        categoryId: input.categoryId,
        unitId: input.unitId,
        minThreshold: input.minThreshold ?? null,
      },
    });
    // Un produit créé avec un seuil part d'un stock nul : l'alerte reflète cet état.
    await recalcAlert(trx, req.ctx, id, {
      operation: 'PRODUCT_CREATED',
      userId: req.user!.id,
      resourceId: id,
    });
    return loadProduct(trx, id);
  });
  ok(res, serialize(row), 201);
});

productsRouter.patch('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'PRODUCT_UPDATE', resourceType: 'product', resourceId: id };
  const input = parse(updateProductSchema, req.body);
  const row = await db().transaction(async (trx) => {
    const before = await trx('products').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Produit introuvable.');
    if (before.status !== 'ACTIVE') {
      throw errors.conflict(
        ERROR_CODES.PRODUCT_ARCHIVED,
        'Un produit archivé ne peut pas être modifié. Réactivez-le d’abord.',
      );
    }
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if ('description' in req.body) patch.description = input.description ?? null;
    if ('minThreshold' in req.body) patch.min_threshold = input.minThreshold ?? null;
    if (input.categoryId !== undefined && input.categoryId !== before.category_id) {
      await lockActiveCategory(trx, input.categoryId);
      patch.category_id = input.categoryId;
    }
    if (input.unitId !== undefined && input.unitId !== before.unit_id) {
      if (await hasMovements(trx, id)) {
        throw errors.conflict(
          ERROR_CODES.UNIT_LOCKED,
          'L’unité est immuable dès le premier mouvement de stock.',
        );
      }
      await lockActiveUnit(trx, input.unitId);
      patch.unit_id = input.unitId;
    }
    if (Object.keys(patch).length === 0) return loadProduct(trx, id);

    await trx('products').where({ id }).update(patch);
    const after = await trx('products').where({ id }).first();
    const changes = diff(
      {
        name: before.name,
        description: before.description,
        categoryId: before.category_id,
        unitId: before.unit_id,
        minThreshold: normalizeQuantity(before.min_threshold),
      },
      {
        name: after.name,
        description: after.description,
        categoryId: after.category_id,
        unitId: after.unit_id,
        minThreshold: normalizeQuantity(after.min_threshold),
      },
    );
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PRODUCT_UPDATED',
      resourceType: 'product',
      resourceId: id,
      result: 'SUCCESS',
      details: changes,
    });
    if ('minThreshold' in changes.after) {
      await writeAudit(trx, req.ctx, {
        actor: actor(req),
        action: 'PRODUCT_THRESHOLD_CHANGED',
        resourceType: 'product',
        resourceId: id,
        result: 'SUCCESS',
        details: { before: changes.before.minThreshold, after: changes.after.minThreshold },
      });
      // Recalcul immédiat de l'alerte (4.4.5, 9.6).
      await recalcAlert(trx, req.ctx, id, {
        operation: 'PRODUCT_THRESHOLD_CHANGED',
        userId: req.user!.id,
        resourceId: id,
      });
    }
    return loadProduct(trx, id);
  });
  ok(res, serialize(row));
});

/** Archivage (4.7) : ADMIN uniquement, stock et historique préservés, alerte résolue. */
productsRouter.post('/:id/archive', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'PRODUCT_ARCHIVE', resourceType: 'product', resourceId: id };
  const row = await db().transaction(async (trx) => {
    const before = await trx('products').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Produit introuvable.');
    if (before.status === 'ARCHIVED') {
      throw errors.conflict(ERROR_CODES.PRODUCT_ARCHIVED, 'Ce produit est déjà archivé.');
    }
    await trx('products').where({ id }).update({ status: 'ARCHIVED' });
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PRODUCT_ARCHIVED',
      resourceType: 'product',
      resourceId: id,
      result: 'SUCCESS',
      details: { name: before.name, sku: before.sku, quantity: normalizeQuantity(before.quantity) },
    });
    await recalcAlert(trx, req.ctx, id, {
      operation: 'PRODUCT_ARCHIVED',
      userId: req.user!.id,
      resourceId: id,
    });
    return loadProduct(trx, id);
  });
  ok(res, serialize(row));
});

const reactivateSchema = z.object({ categoryId: uuidSchema.optional() }).strict();

/** Réactivation (4.8) : la catégorie doit être ACTIVE, sinon l'ADMIN en choisit une autre. */
productsRouter.post('/:id/reactivate', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'PRODUCT_REACTIVATE', resourceType: 'product', resourceId: id };
  const input = parse(reactivateSchema, req.body ?? {});
  const row = await db().transaction(async (trx) => {
    const before = await trx('products').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Produit introuvable.');
    if (before.status !== 'ARCHIVED') {
      throw errors.conflict(ERROR_CODES.PRODUCT_NOT_ARCHIVED, 'Ce produit n’est pas archivé.');
    }
    const categoryId = input.categoryId ?? before.category_id;
    await lockActiveCategory(trx, categoryId).catch((err) => {
      if (!input.categoryId) {
        throw errors.conflict(
          ERROR_CODES.CATEGORY_INACTIVE,
          'La catégorie de ce produit est désactivée : choisissez une catégorie active pour le réactiver.',
        );
      }
      throw err;
    });
    await trx('products').where({ id }).update({ status: 'ACTIVE', category_id: categoryId });
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PRODUCT_REACTIVATED',
      resourceType: 'product',
      resourceId: id,
      result: 'SUCCESS',
      details: { categoryBefore: before.category_id, categoryAfter: categoryId },
    });
    await recalcAlert(trx, req.ctx, id, {
      operation: 'PRODUCT_REACTIVATED',
      userId: req.user!.id,
      resourceId: id,
    });
    return loadProduct(trx, id);
  });
  ok(res, serialize(row));
});

/**
 * Suppression définitive (4.9) : ADMIN, produit sans aucun mouvement.
 * (Les inventaires ne sont pas encore implémentés : aucune référence possible.)
 * Le SKU reste réservé ; une éventuelle alerte est résolue et conservée.
 */
productsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'PRODUCT_DELETE', resourceType: 'product', resourceId: id };
  await db().transaction(async (trx) => {
    const product = await trx('products').where({ id }).forUpdate().first();
    if (!product) throw errors.notFound('Produit introuvable.');
    if (await hasMovements(trx, id)) {
      throw errors.conflict(
        ERROR_CODES.RESOURCE_IN_USE,
        'Ce produit possède des mouvements de stock : archivez-le au lieu de le supprimer.',
      );
    }
    await trx('stock_alerts').where({ product_id: id, status: 'ACTIVE' }).update({
      status: 'RESOLVED',
      resolved_at: trx.fn.now(),
      resolution_reason: 'PRODUCT_DELETED',
    });
    await trx('products').where({ id }).delete();
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PRODUCT_DELETED',
      resourceType: 'product',
      resourceId: id,
      result: 'SUCCESS',
      details: { id, name: product.name, sku: product.sku },
    });
  });
  ok(res, { deleted: true });
});
