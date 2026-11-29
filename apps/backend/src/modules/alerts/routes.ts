import { Router } from 'express';
import { normalizeQuantity } from '@gokari/shared';
import { z } from 'zod';
import { db } from '../../db/knex';
import { iso, paginated, pagination, parse } from '../../lib/http';
import { requireAuth } from '../../middleware/auth';

export const alertsRouter = Router();

export function serializeAlert(row: Record<string, unknown>) {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku,
    unitSymbol: row.unit_symbol,
    status: row.status,
    quantityAtDetection: normalizeQuantity(row.quantity_at_detection as string | null),
    thresholdAtDetection: normalizeQuantity(row.threshold_at_detection as string | null),
    currentQuantity:
      row.current_quantity != null ? normalizeQuantity(row.current_quantity as string) : null,
    detectedAt: iso(row.detected_at as Date | string | null),
    resolvedAt: iso(row.resolved_at as Date | string | null),
    resolutionReason: row.resolution_reason,
  };
}

alertsRouter.use(requireAuth());

/** Consultation seule (9.8, 9.10) : aucune création, résolution ou suppression manuelle. */
alertsRouter.get('/', async (req, res) => {
  const { page, limit, offset } = pagination(req);
  const status = req.query.status
    ? parse(z.enum(['ACTIVE', 'RESOLVED']), req.query.status)
    : undefined;
  const base = db()('stock_alerts as a').modify((qb) => {
    if (status) qb.where('a.status', status);
  });
  const countRows = await base.clone().count<{ count: string }[]>({ count: '*' });
  const count = countRows[0]?.count ?? '0';
  const rows = await base
    .clone()
    .leftJoin('products as p', 'p.id', 'a.product_id')
    .select('a.*', 'p.quantity as current_quantity')
    .orderBy([
      { column: 'a.status', order: 'asc' },
      { column: 'a.detected_at', order: 'desc' },
      { column: 'a.id', order: 'asc' },
    ])
    .limit(limit)
    .offset(offset);
  paginated(res, rows.map(serializeAlert), page, limit, Number(count));
});
