import { Router } from 'express';
import { uuidSchema } from '@gokari/shared';
import { z } from 'zod';
import { db } from '../../db/knex';
import { errors } from '../../lib/errors';
import { iso, paginated, pagination, parse } from '../../lib/http';
import { zonedDayBoundary } from '../../lib/time';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { companyTimeZone } from '../settings/service';

export const auditRouter = Router();

const filtersSchema = z.object({
  actorUserId: uuidSchema.optional(),
  action: z
    .string()
    .trim()
    .regex(/^[A-Z_]{2,64}$/)
    .optional(),
  resourceType: z
    .string()
    .trim()
    .regex(/^[a-z_]{2,40}$/)
    .optional(),
  result: z.enum(['SUCCESS', 'REFUSED', 'FAILURE']).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

/** Consultation du journal d'audit global : ADMIN uniquement, lecture seule (13.8). */
auditRouter.get('/', requireAuth(), requireAdmin, async (req, res) => {
  const { page, limit, offset } = pagination(req);
  const f = parse(filtersSchema, req.query);
  const tz = await companyTimeZone(db());
  const from = f.from ? zonedDayBoundary(f.from, tz, false, 'from') : undefined;
  const to = f.to ? zonedDayBoundary(f.to, tz, true, 'to') : undefined;
  if (from && to && from >= to)
    throw errors.validation([{ field: 'to', message: 'Période invalide.' }]);
  const base = db()('audit_events').modify((qb) => {
    if (f.actorUserId) qb.where('actor_user_id', f.actorUserId);
    if (f.action) qb.where('action', f.action);
    if (f.resourceType) qb.where('resource_type', f.resourceType);
    if (f.result) qb.where('result', f.result);
    if (from) qb.where('occurred_at', '>=', from);
    if (to) qb.where('occurred_at', '<', to);
  });
  const countRows = await base.clone().count<{ count: string }[]>({ count: '*' });
  const count = countRows[0]?.count ?? '0';
  const rows = await base
    .clone()
    .select('*')
    .orderBy([
      { column: 'occurred_at', order: 'desc' },
      { column: 'id', order: 'asc' },
    ])
    .limit(limit)
    .offset(offset);
  paginated(
    res,
    rows.map((r: Record<string, unknown>) => ({
      id: r.id,
      occurredAt: iso(r.occurred_at as Date | string | null),
      actorType: r.actor_type,
      actorUserId: r.actor_user_id,
      actorLabel: r.actor_label,
      action: r.action,
      resourceType: r.resource_type,
      resourceId: r.resource_id,
      result: r.result,
      correlationId: r.correlation_id,
      ip: r.ip,
      details: r.details,
    })),
    page,
    limit,
    Number(count),
  );
});
