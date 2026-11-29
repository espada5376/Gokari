-- =====================================================================
-- Tests des invariants garantis par PostgreSQL.
-- Exécutés dans une transaction annulée : la base reste inchangée.
-- Toute assertion échouée lève une exception "TEST_FAILED".
-- Utilisation : psql -v ON_ERROR_STOP=1 -f invariants.sql (ou test Vitest).
-- =====================================================================
BEGIN;

CREATE FUNCTION pg_temp.expect_fail(p_sql text, p_pattern text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  BEGIN
    EXECUTE p_sql;
  EXCEPTION WHEN others THEN
    IF SQLERRM !~ p_pattern AND SQLSTATE !~ p_pattern THEN
      RAISE EXCEPTION 'TEST_FAILED: erreur inattendue pour [%] : % (%)', p_sql, SQLERRM, SQLSTATE;
    END IF;
    RETURN;
  END;
  RAISE EXCEPTION 'TEST_FAILED: échec attendu (%) pour [%]', p_pattern, p_sql;
END $$;

CREATE FUNCTION pg_temp.assert_eq(p_actual text, p_expected text, p_label text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  IF p_actual IS DISTINCT FROM p_expected THEN
    RAISE EXCEPTION 'TEST_FAILED: % : obtenu %, attendu %', p_label, p_actual, p_expected;
  END IF;
END $$;

CREATE FUNCTION pg_temp.move(p_product uuid, p_type text, p_qty numeric, p_reason text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  p products%ROWTYPE;
  v_delta numeric := CASE WHEN p_type = 'EXIT' THEN -p_qty ELSE p_qty END;
BEGIN
  SELECT * INTO p FROM products WHERE id = p_product FOR UPDATE;
  INSERT INTO stock_movements (product_id, movement_type, quantity, delta, stock_before, stock_after,
    reason, author_id, product_name, product_sku, category_id, category_name, unit_id, unit_name, unit_symbol)
  SELECT p.id, p_type, p_qty, v_delta, p.quantity, p.quantity + v_delta, p_reason,
         '00000000-0000-4000-8000-000000000002', p.name, p.sku, c.id, c.name, u.id, u.name, u.symbol
    FROM categories c, units u WHERE c.id = p.category_id AND u.id = p.unit_id;
END $$;

-- Jeu de données ---------------------------------------------------------
INSERT INTO users (id, username, username_normalized, full_name, role, password_hash) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Admin.Test', 'admin.test', 'Admin Test', 'ADMIN', 'x'),
  ('00000000-0000-4000-8000-000000000002', 'gest1', 'gest1', 'Gestionnaire Un', 'GESTIONNAIRE', 'x');

INSERT INTO categories (id, name, created_by) VALUES
  ('00000000-0000-4000-8000-0000000000c1', 'Céréales', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-0000000000c2', 'Boissons', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-0000000000c3', 'Jamais utilisée', '00000000-0000-4000-8000-000000000001');

INSERT INTO units (id, name, symbol, unit_type, created_by) VALUES
  ('00000000-0000-4000-8000-0000000000a1', 'Bidon', 'bid', 'CUSTOM', '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-0000000000a2', 'Fût', 'fut', 'CUSTOM', '00000000-0000-4000-8000-000000000001');

INSERT INTO sku_registry (sku_normalized, sku, product_id) VALUES
  ('riz-25', 'RIZ-25', '00000000-0000-4000-8000-0000000000b1'),
  ('tmp-1', 'TMP-1', '00000000-0000-4000-8000-0000000000b2');

INSERT INTO products (id, name, sku, sku_normalized, category_id, unit_id, min_threshold, created_by) VALUES
  ('00000000-0000-4000-8000-0000000000b1', 'Riz 25 kg', 'RIZ-25', 'riz-25',
   '00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-0000000000a1', 5,
   '00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-0000000000b2', 'Produit temporaire', 'TMP-1', 'tmp-1',
   '00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-0000000000a2', 3,
   '00000000-0000-4000-8000-000000000002');

DO $$
DECLARE
  v_admin  uuid := '00000000-0000-4000-8000-000000000001';
  v_gest   uuid := '00000000-0000-4000-8000-000000000002';
  v_riz    uuid := '00000000-0000-4000-8000-0000000000b1';
  v_tmp    uuid := '00000000-0000-4000-8000-0000000000b2';
  v_alert  uuid;
  r        record;
BEGIN
  -- Comptes ------------------------------------------------------------
  PERFORM pg_temp.expect_fail($q$INSERT INTO users (username, username_normalized, full_name, role, password_hash)
    VALUES ('second', 'second', 'Second Admin', 'ADMIN', 'x')$q$, 'users_single_admin');
  PERFORM pg_temp.expect_fail(format($q$UPDATE users SET status = 'DISABLED' WHERE id = %L$q$, v_admin), '23514');
  PERFORM pg_temp.expect_fail(format($q$DELETE FROM users WHERE id = %L$q$, v_gest), 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail(format($q$UPDATE users SET role = 'ADMIN' WHERE id = %L$q$, v_gest), 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail(format($q$UPDATE users SET username = 'autre', username_normalized = 'autre' WHERE id = %L$q$, v_gest), 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail($q$INSERT INTO users (username, username_normalized, full_name, role, password_hash)
    VALUES ('GEST1', 'gest1', 'Doublon', 'GESTIONNAIRE', 'x')$q$, 'users_username_normalized_key');
  UPDATE users SET status = 'DISABLED' WHERE id = v_gest;
  UPDATE users SET status = 'ACTIVE' WHERE id = v_gest;

  -- Journal d'audit append-only ---------------------------------------
  INSERT INTO audit_events (actor_type, actor_user_id, action, resource_type, result)
  VALUES ('USER', v_admin, 'TEST', 'test', 'SUCCESS');
  PERFORM pg_temp.expect_fail($q$UPDATE audit_events SET action = 'X'$q$, 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail($q$DELETE FROM audit_events$q$, 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail($q$TRUNCATE audit_events$q$, 'GOKARI_IMMUTABLE');

  -- Stock initial et écriture directe interdite -----------------------
  PERFORM pg_temp.assert_eq((SELECT quantity::text FROM products WHERE id = v_riz), '0.000', 'stock initial');
  PERFORM pg_temp.expect_fail(format($q$UPDATE products SET quantity = 10 WHERE id = %L$q$, v_riz), 'GOKARI_STOCK_DIRECT_WRITE');
  PERFORM pg_temp.expect_fail($q$INSERT INTO sku_registry VALUES ('x-1', 'X-1', gen_random_uuid());
    INSERT INTO products (name, sku, sku_normalized, category_id, unit_id, quantity, created_by)
    VALUES ('Direct', 'X-1', 'x-1', '00000000-0000-4000-8000-0000000000c1',
            '00000000-0000-4000-8000-0000000000a1', 4, '00000000-0000-4000-8000-000000000002')$q$,
    'GOKARI_STOCK_DIRECT_WRITE');

  -- Mouvements : calcul, stock non négatif, immutabilité ---------------
  PERFORM pg_temp.move(v_riz, 'ENTRY', 10);
  PERFORM pg_temp.assert_eq((SELECT quantity::text FROM products WHERE id = v_riz), '10.000', 'après ENTRY 10');
  PERFORM pg_temp.move(v_riz, 'EXIT', 4);
  PERFORM pg_temp.assert_eq((SELECT quantity::text FROM products WHERE id = v_riz), '6.000', 'après EXIT 4');
  PERFORM pg_temp.expect_fail(format($q$SELECT pg_temp.move(%L, 'EXIT', 7)$q$, v_riz), 'stock_after_check|23514');
  PERFORM pg_temp.assert_eq((SELECT quantity::text FROM products WHERE id = v_riz), '6.000', 'sortie refusée sans effet');
  PERFORM pg_temp.move(v_riz, 'ADJUSTMENT', -0.5, 'Casse');
  PERFORM pg_temp.assert_eq((SELECT quantity::text FROM products WHERE id = v_riz), '5.500', 'après ajustement -0.5');
  PERFORM pg_temp.expect_fail(format($q$SELECT pg_temp.move(%L, 'ADJUSTMENT', 1)$q$, v_riz), '23514');
  PERFORM pg_temp.expect_fail(format($q$SELECT pg_temp.move(%L, 'ENTRY', 0)$q$, v_riz), '23514');
  PERFORM pg_temp.expect_fail(format($q$SELECT pg_temp.move(%L, 'EXIT', -1)$q$, v_riz), '23514');
  -- stock_before incohérent avec le stock courant
  PERFORM pg_temp.expect_fail(format($q$INSERT INTO stock_movements (product_id, movement_type, quantity, delta,
      stock_before, stock_after, author_id, product_name, product_sku, category_id, category_name, unit_id,
      unit_name, unit_symbol) VALUES (%L, 'ENTRY', 1, 1, 99, 100, %L, 'n', 's', gen_random_uuid(), 'c',
      gen_random_uuid(), 'u', 'u')$q$, v_riz, v_gest), 'GOKARI_STOCK_MISMATCH');
  -- relation stock après = stock avant + variation
  PERFORM pg_temp.expect_fail(format($q$INSERT INTO stock_movements (product_id, movement_type, quantity, delta,
      stock_before, stock_after, author_id, product_name, product_sku, category_id, category_name, unit_id,
      unit_name, unit_symbol) VALUES (%L, 'ENTRY', 1, 1, 5.5, 9, %L, 'n', 's', gen_random_uuid(), 'c',
      gen_random_uuid(), 'u', 'u')$q$, v_riz, v_gest), '23514');
  PERFORM pg_temp.expect_fail($q$UPDATE stock_movements SET reason = 'modifié'$q$, 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail($q$DELETE FROM stock_movements$q$, 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.assert_eq((SELECT count(*)::text FROM stock_movements WHERE product_id = v_riz), '3', 'mouvements conservés');
  PERFORM pg_temp.assert_eq(
    (SELECT bool_and(stock_after = stock_before + delta)::text FROM stock_movements), 'true', 'cohérence des mouvements');

  -- Unité immuable après le premier mouvement, SKU immuable ------------
  PERFORM pg_temp.expect_fail(format($q$UPDATE products SET unit_id = '00000000-0000-4000-8000-0000000000a2' WHERE id = %L$q$, v_riz), 'GOKARI_UNIT_LOCKED');
  UPDATE products SET unit_id = '00000000-0000-4000-8000-0000000000a1' WHERE id = v_tmp; -- avant mouvement : autorisé
  PERFORM pg_temp.expect_fail(format($q$UPDATE products SET sku = 'AUTRE', sku_normalized = 'autre' WHERE id = %L$q$, v_riz), 'GOKARI_IMMUTABLE');

  -- Unités -------------------------------------------------------------
  PERFORM pg_temp.expect_fail($q$UPDATE units SET name = 'Pièces' WHERE symbol = 'pcs'$q$, 'GOKARI_UNIT_PREDEFINED');
  PERFORM pg_temp.expect_fail($q$UPDATE units SET status = 'DISABLED' WHERE symbol = 'kg'$q$, 'GOKARI_UNIT_PREDEFINED|23514');
  PERFORM pg_temp.expect_fail($q$DELETE FROM units WHERE symbol = 'g'$q$, 'GOKARI_UNIT_PREDEFINED');
  PERFORM pg_temp.expect_fail($q$UPDATE units SET symbol = 'bd' WHERE symbol = 'bid'$q$, 'GOKARI_UNIT_LOCKED');
  PERFORM pg_temp.expect_fail($q$INSERT INTO units (name, symbol, unit_type, created_by)
    VALUES ('KILOGRAMME', 'kgx', 'CUSTOM', '00000000-0000-4000-8000-000000000001')$q$, 'units_name_ci');
  PERFORM pg_temp.expect_fail($q$INSERT INTO units (name, symbol, unit_type, created_by)
    VALUES ('Millilitres', 'ML', 'CUSTOM', '00000000-0000-4000-8000-000000000001')$q$, 'units_symbol_ci');
  UPDATE units SET status = 'DISABLED' WHERE symbol = 'bid'; -- désactivation d'une unité utilisée : autorisée
  PERFORM pg_temp.expect_fail($q$DELETE FROM units WHERE symbol = 'fut'$q$, 'unit_usages|23503');

  -- Catégories ---------------------------------------------------------
  PERFORM pg_temp.expect_fail($q$INSERT INTO categories (name, created_by)
    VALUES ('CÉRÉALES', '00000000-0000-4000-8000-000000000001')$q$, 'categories_name_ci');
  PERFORM pg_temp.expect_fail($q$DELETE FROM categories WHERE id = '00000000-0000-4000-8000-0000000000c1'$q$, '23503');
  DELETE FROM categories WHERE id = '00000000-0000-4000-8000-0000000000c3'; -- jamais utilisée : autorisé

  -- Alertes -------------------------------------------------------------
  -- Riz : seuil 5, stock 5.5 -> aucune alerte.
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'NONE', 'pas d''alerte au-dessus du seuil');
  PERFORM pg_temp.move(v_riz, 'EXIT', 0.5);
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'CREATED', 'alerte quand stock = seuil');
  v_alert := r.alert_id;
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'NONE', 'pas de doublon d''alerte');
  PERFORM pg_temp.expect_fail(format($q$INSERT INTO stock_alerts (product_id, product_name, product_sku, unit_symbol,
    status, quantity_at_detection, threshold_at_detection) VALUES (%L, 'x', 'x', 'x', 'ACTIVE', 1, 1)$q$, v_riz),
    'stock_alerts_one_active');
  PERFORM pg_temp.move(v_riz, 'ENTRY', 1);
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'RESOLVED', 'résolution au-dessus du seuil');
  PERFORM pg_temp.assert_eq((SELECT resolution_reason FROM stock_alerts WHERE id = v_alert),
    'STOCK_ABOVE_THRESHOLD', 'motif de résolution');
  PERFORM pg_temp.expect_fail(format($q$UPDATE stock_alerts SET status = 'ACTIVE', resolved_at = NULL,
    resolution_reason = NULL WHERE id = %L$q$, v_alert), 'GOKARI_IMMUTABLE');
  PERFORM pg_temp.expect_fail($q$DELETE FROM stock_alerts$q$, 'GOKARI_IMMUTABLE');
  -- Nouvel épisode = nouvelle alerte
  PERFORM pg_temp.move(v_riz, 'EXIT', 2);
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'CREATED', 'nouvel épisode');
  PERFORM pg_temp.assert_eq((SELECT count(*)::text FROM stock_alerts WHERE product_id = v_riz), '2', 'historique des épisodes');
  -- Suppression du seuil
  UPDATE products SET min_threshold = NULL WHERE id = v_riz;
  SELECT * INTO r FROM gokari_recalc_alert(v_riz);
  PERFORM pg_temp.assert_eq(r.action, 'RESOLVED', 'résolution par suppression du seuil');
  -- Seuil zéro et stock zéro -> alerte ; archivage -> résolution
  UPDATE products SET min_threshold = 0 WHERE id = v_tmp;
  SELECT * INTO r FROM gokari_recalc_alert(v_tmp);
  PERFORM pg_temp.assert_eq(r.action, 'CREATED', 'seuil 0 et stock 0');
  UPDATE products SET status = 'ARCHIVED' WHERE id = v_tmp;
  SELECT * INTO r FROM gokari_recalc_alert(v_tmp);
  PERFORM pg_temp.assert_eq(r.action, 'RESOLVED', 'résolution à l''archivage');
  PERFORM pg_temp.expect_fail(format($q$SELECT pg_temp.move(%L, 'ENTRY', 1)$q$, v_tmp), 'GOKARI_PRODUCT_ARCHIVED');

  -- Suppression définitive d'un produit sans mouvement ------------------
  DELETE FROM products WHERE id = v_tmp;
  PERFORM pg_temp.assert_eq((SELECT count(*)::text FROM stock_alerts WHERE product_name = 'Produit temporaire'
    AND product_id IS NULL), '1', 'alerte historique conservée après suppression');
  -- SKU réservé définitivement
  PERFORM pg_temp.expect_fail($q$INSERT INTO sku_registry VALUES ('tmp-1', 'TMP-1', gen_random_uuid())$q$, 'sku_registry_pkey');
  PERFORM pg_temp.expect_fail($q$DELETE FROM sku_registry$q$, 'GOKARI_IMMUTABLE');
  -- La catégorie et l'unité du produit supprimé restent non supprimables
  PERFORM pg_temp.expect_fail($q$DELETE FROM categories WHERE id = '00000000-0000-4000-8000-0000000000c2'$q$, '23503');
  -- Produit avec mouvements : suppression impossible
  PERFORM pg_temp.expect_fail(format($q$DELETE FROM products WHERE id = %L$q$, v_riz), '23503|GOKARI');

  -- Paramètres ---------------------------------------------------------
  INSERT INTO app_settings (company_name) VALUES ('Test');
  PERFORM pg_temp.expect_fail($q$INSERT INTO app_settings (company_name) VALUES ('Deuxième')$q$, 'app_settings_pkey');
  PERFORM pg_temp.expect_fail($q$UPDATE app_settings SET currency = 'EUR'$q$, '23514');
  PERFORM pg_temp.expect_fail($q$UPDATE app_settings SET decimal_separator = ' '$q$, '23514');
  PERFORM pg_temp.expect_fail($q$DELETE FROM app_settings$q$, 'GOKARI_IMMUTABLE');

  RAISE NOTICE 'INVARIANTS_OK';
END $$;

ROLLBACK;
