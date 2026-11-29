import type { Knex } from 'knex';
import { writeAudit } from '../../lib/audit';
import type { RequestContext } from '../../types';

/**
 * Recalcule l'alerte d'un produit dans la transaction de l'opération d'origine (9.7.1).
 * Le produit doit déjà être verrouillé. La création ou la résolution est auditée
 * avec le système comme acteur et l'opération métier à l'origine du changement (9.11).
 */
export async function recalcAlert(
  trx: Knex.Transaction,
  ctx: RequestContext | null,
  productId: string,
  origin: { operation: string; userId?: string; resourceId?: string | null },
): Promise<'CREATED' | 'RESOLVED' | 'NONE'> {
  const result = await trx.raw('SELECT action, alert_id FROM gokari_recalc_alert(?)', [productId]);
  const row = result.rows[0] as {
    action: 'CREATED' | 'RESOLVED' | 'NONE';
    alert_id: string | null;
  };
  if (row.action !== 'NONE') {
    await writeAudit(trx, ctx, {
      actor: { type: 'SYSTEM', label: 'gokari' },
      action: row.action === 'CREATED' ? 'STOCK_ALERT_CREATED' : 'STOCK_ALERT_RESOLVED',
      resourceType: 'stock_alert',
      resourceId: row.alert_id,
      result: 'SUCCESS',
      details: {
        productId,
        previousState: row.action === 'CREATED' ? null : 'ACTIVE',
        newState: row.action === 'CREATED' ? 'ACTIVE' : 'RESOLVED',
        origin,
      },
    });
  }
  return row.action;
}
