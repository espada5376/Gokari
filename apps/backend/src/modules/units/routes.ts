import { Router, type Request } from 'express';
import { ERROR_CODES, catalogStatusSchema, unitInputSchema, uuidSchema } from '@gokari/shared';
import type { Knex } from 'knex';
import { db } from '../../db/knex';
import { diff, writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { iso, ok, parse } from '../../lib/http';
import { requireAdmin, requireAuth } from '../../middleware/auth';

export const unitsRouter = Router();

function serialize(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    symbol: row.symbol,
    type: row.unit_type,
    status: row.status,
    productCount: row.product_count !== undefined ? Number(row.product_count) : undefined,
    createdAt: iso(row.created_at as Date | string | null),
    updatedAt: iso(row.updated_at as Date | string | null),
  };
}

const actor = (req: Request) => ({
  type: 'USER' as const,
  userId: req.user!.id,
  label: req.user!.username,
});

async function lockCustomUnit(trx: Knex.Transaction, id: string) {
  const unit = await trx('units').where({ id }).forUpdate().first();
  if (!unit) throw errors.notFound('Unité introuvable.');
  if (unit.unit_type === 'PREDEFINED') {
    throw errors.conflict(
      ERROR_CODES.UNIT_PREDEFINED,
      'Les unités prédéfinies ne peuvent être ni modifiées, ni désactivées, ni supprimées.',
    );
  }
  return unit;
}

unitsRouter.use(requireAuth());

unitsRouter.get('/', async (req, res) => {
  const status = req.query.status ? parse(catalogStatusSchema, req.query.status) : undefined;
  const rows = await db()('units as u')
    .select('u.*')
    .select(db().raw('(SELECT count(*) FROM products p WHERE p.unit_id = u.id) AS product_count'))
    .modify((qb) => {
      if (status) qb.where('u.status', status);
    })
    .orderBy([{ column: 'u.unit_type', order: 'desc' }, { column: 'u.name' }]);
  ok(res, rows.map(serialize));
});

unitsRouter.post('/', requireAdmin, async (req, res) => {
  req.auditTarget = { action: 'UNIT_CREATE', resourceType: 'unit' };
  const input = parse(unitInputSchema, req.body);
  const row = await db().transaction(async (trx) => {
    const [created] = await trx('units')
      .insert({
        name: input.name,
        symbol: input.symbol,
        unit_type: 'CUSTOM',
        created_by: req.user!.id,
      })
      .returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'UNIT_CREATED',
      resourceType: 'unit',
      resourceId: created.id,
      result: 'SUCCESS',
      details: { name: created.name, symbol: created.symbol },
    });
    return created;
  });
  ok(res, serialize(row), 201);
});

/** Modification (6.6) : uniquement une unité personnalisée associée à aucun produit. */
unitsRouter.patch('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'UNIT_UPDATE', resourceType: 'unit', resourceId: id };
  const input = parse(unitInputSchema.partial(), req.body);
  const row = await db().transaction(async (trx) => {
    const before = await lockCustomUnit(trx, id);
    if (await trx('products').where({ unit_id: id }).first()) {
      throw errors.conflict(
        ERROR_CODES.UNIT_LOCKED,
        'Cette unité est utilisée par au moins un produit et ne peut plus être modifiée.',
      );
    }
    const patch: Record<string, unknown> = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.symbol !== undefined) patch.symbol = input.symbol;
    if (Object.keys(patch).length === 0) return before;
    const [after] = await trx('units').where({ id }).update(patch).returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'UNIT_UPDATED',
      resourceType: 'unit',
      resourceId: id,
      result: 'SUCCESS',
      details: diff(
        { name: before.name, symbol: before.symbol },
        { name: after.name, symbol: after.symbol },
      ),
    });
    return after;
  });
  ok(res, serialize(row));
});

async function setStatus(req: Request, id: string, status: 'ACTIVE' | 'DISABLED') {
  return db().transaction(async (trx) => {
    const before = await lockCustomUnit(trx, id);
    if (before.status === status) return before;
    const [after] = await trx('units').where({ id }).update({ status }).returning('*');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: status === 'DISABLED' ? 'UNIT_DISABLED' : 'UNIT_REACTIVATED',
      resourceType: 'unit',
      resourceId: id,
      result: 'SUCCESS',
      details: { name: before.name, symbol: before.symbol },
    });
    return after;
  });
}

unitsRouter.post('/:id/disable', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'UNIT_DISABLE', resourceType: 'unit', resourceId: id };
  ok(res, serialize(await setStatus(req, id, 'DISABLED')));
});

unitsRouter.post('/:id/enable', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'UNIT_REACTIVATE', resourceType: 'unit', resourceId: id };
  ok(res, serialize(await setStatus(req, id, 'ACTIVE')));
});

unitsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'UNIT_DELETE', resourceType: 'unit', resourceId: id };
  await db().transaction(async (trx) => {
    const unit = await lockCustomUnit(trx, id);
    if (await trx('unit_usages').where({ unit_id: id }).first()) {
      throw errors.conflict(
        ERROR_CODES.RESOURCE_IN_USE,
        'Cette unité a déjà été utilisée : désactivez-la au lieu de la supprimer.',
      );
    }
    await trx('units').where({ id }).delete();
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'UNIT_DELETED',
      resourceType: 'unit',
      resourceId: id,
      result: 'SUCCESS',
      details: { id, name: unit.name, symbol: unit.symbol, type: unit.unit_type },
    });
  });
  ok(res, { deleted: true });
});
