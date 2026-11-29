import { Router } from 'express';
import { MOVEMENT_TYPES, createMovementSchema, uuidSchema } from '@gokari/shared';
import type { Knex } from 'knex';
import { z } from 'zod';
import { db } from '../../db/knex';
import { errors } from '../../lib/errors';
import { ok, paginated, pagination, parse } from '../../lib/http';
import {
  claimIdempotencyKey,
  completeIdempotencyKey,
  idempotencyKey,
  requestHash,
} from '../../lib/idempotency';
import { zonedDayBoundary } from '../../lib/time';
import { requireAuth } from '../../middleware/auth';
import { companyTimeZone } from '../settings/service';
import { createMovement, serializeMovement } from './service';

export const movementsRouter = Router();
const OPERATION = 'STOCK_MOVEMENT_CREATE';

export const movementFiltersSchema = z.object({
  productId: uuidSchema.optional(),
  type: z.enum(MOVEMENT_TYPES).optional(),
  authorId: uuidSchema.optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

/** Applique les filtres de période dans le fuseau de l'entreprise (11.6.2). */
export async function movementFilters(conn: Knex | Knex.Transaction, query: unknown) {
  const f = parse(movementFiltersSchema, query);
  const tz = await companyTimeZone(conn);
  const from = f.from ? zonedDayBoundary(f.from, tz, false, 'from') : undefined;
  const to = f.to ? zonedDayBoundary(f.to, tz, true, 'to') : undefined;
  if (from && to && from >= to) {
    throw errors.validation([
      { field: 'to', message: 'La date de fin doit suivre la date de début.' },
    ]);
  }
  return (qb: Knex.QueryBuilder) => {
    if (f.productId) qb.where('m.product_id', f.productId);
    if (f.type) qb.where('m.movement_type', f.type);
    if (f.authorId) qb.where('m.author_id', f.authorId);
    if (from) qb.where('m.created_at', '>=', from);
    if (to) qb.where('m.created_at', '<', to);
  };
}

movementsRouter.use(requireAuth());

movementsRouter.get('/', async (req, res) => {
  const { page, limit, offset } = pagination(req);
  const apply = await movementFilters(db(), req.query);
  const base = db()('stock_movements as m').modify(apply);
  const countRows = await base.clone().count<{ count: string }[]>({ count: '*' });
  const count = countRows[0]?.count ?? '0';
  const rows = await base
    .clone()
    .join('users as u', 'u.id', 'm.author_id')
    .select('m.*', 'u.username as author_username', 'u.full_name as author_full_name')
    .orderBy([
      { column: 'm.created_at', order: 'desc' },
      { column: 'm.sequence_no', order: 'desc' },
    ])
    .limit(limit)
    .offset(offset);
  paginated(res, rows.map(serializeMovement), page, limit, Number(count));
});

movementsRouter.post('/', async (req, res) => {
  req.auditTarget = { action: 'STOCK_MOVEMENT_CREATE', resourceType: 'stock_movement' };
  const key = idempotencyKey(req);
  const input = parse(createMovementSchema, req.body);
  const user = req.user!;
  const hash = requestHash(input);

  const outcome = await db().transaction(async (trx) => {
    const claim = await claimIdempotencyKey(trx, user.id, OPERATION, key, hash);
    if (claim.replay) return { status: claim.status, body: claim.body, replayed: true };
    const movement = await createMovement(trx, req.ctx, user, input, key);
    const body = { success: true, data: movement, meta: null };
    await completeIdempotencyKey(trx, user.id, OPERATION, key, 201, body);
    return { status: 201, body, replayed: false };
  });

  if (outcome.replayed) res.setHeader('Idempotent-Replayed', 'true');
  res.status(outcome.status).json(outcome.body);
});

// Les mouvements validés sont immuables : aucune route PATCH ni DELETE (7.10).
movementsRouter.get('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  const row = await db()('stock_movements as m')
    .join('users as u', 'u.id', 'm.author_id')
    .select('m.*', 'u.username as author_username', 'u.full_name as author_full_name')
    .where('m.id', id)
    .first();
  if (!row) throw errors.notFound('Mouvement introuvable.');
  ok(res, serializeMovement(row));
});
