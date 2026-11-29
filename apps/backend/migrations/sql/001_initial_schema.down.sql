-- Retour arrière du schéma initial : DESTRUCTIF, réservé au développement local.
-- Le script de migration refuse son exécution lorsque NODE_ENV=production.
DROP TABLE IF EXISTS idempotency_keys, stock_alerts, stock_movements, products, sku_registry,
  unit_usages, units, category_usages, categories, audit_events, auth_failures,
  user_sessions, mfa_recovery_codes, users, app_settings CASCADE;
DROP FUNCTION IF EXISTS gokari_recalc_alert(uuid), gokari_alerts_guard(), gokari_movements_apply(),
  gokari_movements_check_product(), gokari_products_track_usage(), gokari_products_guard(),
  gokari_units_guard(), gokari_users_guard(), gokari_forbid_change(), gokari_touch_updated_at() CASCADE;
