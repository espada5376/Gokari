import { Router } from 'express';
import { db } from '../../db/knex';
import { ok } from '../../lib/http';
import { requireAuth } from '../../middleware/auth';
import { serializeAlert } from '../alerts/routes';
import { companyTimeZone } from '../settings/service';
import { DASHBOARD_CHART_SQL, DASHBOARD_INDICATORS_SQL } from './queries';

export const dashboardRouter = Router();

dashboardRouter.use(requireAuth());

/** Mêmes indicateurs pour ADMIN et GESTIONNAIRE (10.1, 10.7). */
dashboardRouter.get('/', async (_req, res) => {
  const k = db();
  const tz = await companyTimeZone(k);
  // Lecture cohérente des indicateurs, du graphique et des alertes.
  const data = await k.transaction(
    async (trx) => {
      const indicators = (await trx.raw(DASHBOARD_INDICATORS_SQL, { tz })).rows[0];
      const chart = (await trx.raw(DASHBOARD_CHART_SQL, { tz })).rows;
      const alerts = await trx('stock_alerts as a')
        .leftJoin('products as p', 'p.id', 'a.product_id')
        .where('a.status', 'ACTIVE')
        .select('a.*', 'p.quantity as current_quantity')
        .orderBy('a.detected_at', 'desc')
        .limit(10);
      return { indicators, chart, alerts };
    },
    { isolationLevel: 'repeatable read', readOnly: true },
  );
  ok(res, {
    timezone: tz,
    activeProducts: Number(data.indicators.active_products),
    lowStockProducts: Number(data.indicators.low_stock_products),
    outOfStockProducts: Number(data.indicators.out_of_stock_products),
    movementsToday: Number(data.indicators.movements_today),
    chart: data.chart.map((r: Record<string, string>) => ({
      day: r.day,
      entries: Number(r.entries),
      exits: Number(r.exits),
      adjustments: Number(r.adjustments),
    })),
    activeAlerts: data.alerts.map(serializeAlert),
  });
});
