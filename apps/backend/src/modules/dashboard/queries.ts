/**
 * Requêtes du tableau de bord (section 10), calculées côté backend.
 * Les journées sont déterminées dans le fuseau de l'entreprise puis
 * converties en UTC pour interroger les horodatages (10.4.2).
 */
export const DASHBOARD_INDICATORS_SQL = `
WITH bounds AS (
  SELECT (date_trunc('day', now() AT TIME ZONE :tz) AT TIME ZONE :tz) AS today_start
)
SELECT
  (SELECT count(*) FROM products WHERE status = 'ACTIVE') AS active_products,
  (SELECT count(*) FROM products
     WHERE status = 'ACTIVE' AND min_threshold IS NOT NULL AND quantity <= min_threshold) AS low_stock_products,
  (SELECT count(*) FROM products WHERE status = 'ACTIVE' AND quantity = 0) AS out_of_stock_products,
  (SELECT count(*) FROM stock_movements, bounds
     WHERE created_at >= bounds.today_start
       AND created_at < bounds.today_start + interval '1 day') AS movements_today
`;

/**
 * Sept journées calendaires, journée actuelle incluse ; les journées sans
 * mouvement valent zéro (10.3.2). Les séries comptent des mouvements : les
 * quantités d'unités différentes ne sont pas additionnées (10.3.2).
 */
export const DASHBOARD_CHART_SQL = `
WITH days AS (
  SELECT generate_series(
           (now() AT TIME ZONE :tz)::date - 6,
           (now() AT TIME ZONE :tz)::date,
           interval '1 day')::date AS day
),
counts AS (
  SELECT (created_at AT TIME ZONE :tz)::date AS day, movement_type, count(*) AS n
    FROM stock_movements
   WHERE created_at >= (((now() AT TIME ZONE :tz)::date - 6)::timestamp AT TIME ZONE :tz)
   GROUP BY 1, 2
)
SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
       coalesce(sum(c.n) FILTER (WHERE c.movement_type = 'ENTRY'), 0) AS entries,
       coalesce(sum(c.n) FILTER (WHERE c.movement_type = 'EXIT'), 0) AS exits,
       coalesce(sum(c.n) FILTER (WHERE c.movement_type = 'ADJUSTMENT'), 0) AS adjustments
  FROM days d
  LEFT JOIN counts c ON c.day = d.day
 GROUP BY d.day
 ORDER BY d.day
`;
