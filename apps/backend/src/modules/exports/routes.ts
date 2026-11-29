import { Router, type Request, type Response } from 'express';
import {
  ERROR_CODES,
  EXPORT_MAX_ROWS,
  formatQuantity,
  productStatusSchema,
  uuidSchema,
  type NumberFormatOptions,
} from '@gokari/shared';
import type { Knex } from 'knex';
import { z } from 'zod';
import { db } from '../../db/knex';
import { auditRefusal, writeAudit } from '../../lib/audit';
import { CSV_BOM, csvHeader, csvLine, date, num, text } from '../../lib/csv';
import { errors } from '../../lib/errors';
import { formatZoned } from '../../lib/time';
import { likePattern, parse, queryString } from '../../lib/http';
import { requireAuth } from '../../middleware/auth';
import { movementFilters } from '../movements/routes';
import { getSettings, type Settings } from '../settings/service';

export const exportsRouter = Router();
exportsRouter.use(requireAuth());

const TYPE_LABELS: Record<string, string> = {
  ENTRY: 'Entrée',
  EXIT: 'Sortie',
  ADJUSTMENT: 'Ajustement',
};

function fileName(type: string, settings: Settings) {
  return `GOKARI_${type}_${formatZoned(new Date(), settings.timezone, 'yyyy-MM-dd_HH-mm')}.csv`;
}

/**
 * Exécute un export sur un snapshot cohérent (11.7) : comptage et lecture dans
 * une même transaction REPEATABLE READ. Au-delà de 10 000 lignes, aucun fichier
 * partiel n'est produit (11.8).
 */
async function runExport(
  req: Request,
  res: Response,
  type: 'produits' | 'mouvements',
  build: (
    trx: Knex.Transaction,
    settings: Settings,
  ) => { count: Knex.QueryBuilder; rows: Knex.QueryBuilder },
  render: (row: Record<string, unknown>, settings: Settings, fmt: NumberFormatOptions) => string,
  header: string[],
) {
  const k = db();
  const result = await k.transaction(
    async (trx) => {
      const settings = await getSettings(trx);
      const { count, rows } = build(trx, settings);
      const totalRowsResult = await count.count<{ total: string }[]>({ total: '*' });
      const total = totalRowsResult[0]?.total ?? '0';
      const totalRows = Number(total);
      if (totalRows > EXPORT_MAX_ROWS) return { tooLarge: true as const, totalRows, settings };
      return { tooLarge: false as const, totalRows, settings, data: await rows };
    },
    { isolationLevel: 'repeatable read', readOnly: true },
  );

  if (result.tooLarge) {
    await auditRefusal(req, {
      action: 'EXPORT_REFUSED',
      resourceType: 'report',
      resourceId: type,
      details: { reason: 'ROW_LIMIT', rows: result.totalRows, limit: EXPORT_MAX_ROWS },
    });
    throw errors.unprocessable(
      ERROR_CODES.EXPORT_TOO_LARGE,
      `L’export contient ${result.totalRows} lignes, au-delà de la limite de ${EXPORT_MAX_ROWS}. Réduisez les filtres.`,
      { rows: result.totalRows, limit: EXPORT_MAX_ROWS },
    );
  }

  const fmt: NumberFormatOptions = {
    decimalSeparator: result.settings.decimalSeparator,
    thousandsSeparator: result.settings.thousandsSeparator,
  };
  let body = CSV_BOM + csvHeader(header);
  for (const row of result.data) body += render(row, result.settings, fmt);

  await writeAudit(k, req.ctx, {
    actor: { type: 'USER', userId: req.user!.id, label: req.user!.username },
    action: 'EXPORT_GENERATED',
    resourceType: 'report',
    resourceId: type,
    result: 'SUCCESS',
    details: { rows: result.totalRows, filters: req.query },
  });
  // Téléchargement direct, sans conservation sur le serveur (registre 8.2).
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName(type, result.settings)}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.send(body);
}

const productFilters = z.object({
  status: productStatusSchema.optional(),
  categoryId: uuidSchema.optional(),
});

const csvTextValue = (value: unknown): string | null =>
  value == null ? null : typeof value === 'string' ? value : String(value);

exportsRouter.get('/products.csv', async (req, res) => {
  const f = parse(productFilters, req.query);
  const q = queryString(req, 'q');
  await runExport(
    req,
    res,
    'produits',
    (trx) => {
      const base = trx('products as p').modify((qb) => {
        if (q)
          qb.where((w) =>
            w.whereILike('p.name', likePattern(q)).orWhereILike('p.sku', likePattern(q)),
          );
        if (f.status) qb.where('p.status', f.status);
        if (f.categoryId) qb.where('p.category_id', f.categoryId);
      });
      return {
        count: base.clone(),
        rows: base
          .clone()
          .join('categories as c', 'c.id', 'p.category_id')
          .join('units as u', 'u.id', 'p.unit_id')
          .select(
            'p.*',
            'c.name as category_name',
            'u.name as unit_name',
            'u.symbol as unit_symbol',
          )
          .orderBy([{ column: 'p.name' }, { column: 'p.id' }]),
      };
    },
    (r, _s, fmt) =>
      csvLine([
        text(csvTextValue(r.name)),
        text(csvTextValue(r.sku)),
        text(csvTextValue(r.category_name)),
        text(`${csvTextValue(r.unit_name)} (${csvTextValue(r.unit_symbol)})`),
        num(formatQuantity(csvTextValue(r.quantity), fmt)),
        num(r.min_threshold == null ? null : formatQuantity(csvTextValue(r.min_threshold), fmt)),
        text(r.status === 'ACTIVE' ? 'Actif' : 'Archivé'),
      ]),
    ['Nom', 'SKU', 'Catégorie', 'Unité', 'Quantité disponible', 'Seuil minimal', 'Statut'],
  );
});

exportsRouter.get('/movements.csv', async (req, res) => {
  const apply = await movementFilters(db(), req.query);
  await runExport(
    req,
    res,
    'mouvements',
    (trx) => {
      const base = trx('stock_movements as m').modify(apply);
      return {
        count: base.clone(),
        rows: base
          .clone()
          .join('users as u', 'u.id', 'm.author_id')
          .select('m.*', 'u.username as author_username', 'u.full_name as author_full_name')
          .orderBy([
            { column: 'm.created_at', order: 'desc' },
            { column: 'm.sequence_no', order: 'desc' },
          ]),
      };
    },
    (r, s, fmt) =>
      csvLine([
        text(csvTextValue(r.id)),
        text(csvTextValue(r.product_id)),
        text(csvTextValue(r.product_name)),
        text(csvTextValue(r.product_sku)),
        text(csvTextValue(r.category_name)),
        text(`${csvTextValue(r.unit_name)} (${csvTextValue(r.unit_symbol)})`),
        text(TYPE_LABELS[String(r.movement_type)] ?? csvTextValue(r.movement_type)),
        num(formatQuantity(csvTextValue(r.quantity), fmt)),
        num(formatQuantity(csvTextValue(r.stock_before), fmt)),
        num(formatQuantity(csvTextValue(r.stock_after), fmt)),
        text(csvTextValue(r.reason)),
        text(`${csvTextValue(r.author_full_name)} (${csvTextValue(r.author_username)})`),
        date(
          formatZoned(r.created_at as Date | string, s.timezone, `${s.dateFormat} ${s.timeFormat}`),
        ),
        date(new Date(r.created_at as Date | string).toISOString()),
        text(csvTextValue(r.original_movement_id)),
        text(csvTextValue(r.inventory_id)),
      ]),
    [
      'Identifiant',
      'Produit (ID)',
      'Nom du produit',
      'SKU',
      'Catégorie',
      'Unité',
      'Type',
      'Quantité',
      'Stock avant',
      'Stock après',
      'Motif',
      'Auteur',
      'Date',
      'Horodatage UTC',
      'Mouvement initial',
      'Inventaire',
    ],
  );
});
