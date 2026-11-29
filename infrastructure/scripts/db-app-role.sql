-- =====================================================================
-- Rôle applicatif restreint (13.7) : à exécuter par un opérateur technique
-- avec le rôle propriétaire, APRÈS les migrations.
-- Le rôle applicatif ne peut ni modifier ni supprimer l'audit, les
-- mouvements, ni désactiver les triggers (il n'est pas propriétaire).
-- Remplacer :app_password par un secret généré.
-- =====================================================================
CREATE ROLE gokari_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE gokari TO gokari_app;
GRANT USAGE ON SCHEMA public TO gokari_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO gokari_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO gokari_app;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO gokari_app;

-- Append-only / immuables
REVOKE UPDATE, DELETE, TRUNCATE ON audit_events FROM gokari_app;
REVOKE UPDATE, DELETE, TRUNCATE ON stock_movements FROM gokari_app;
REVOKE UPDATE, DELETE, TRUNCATE ON sku_registry, category_usages, unit_usages FROM gokari_app;
REVOKE DELETE, TRUNCATE ON users, stock_alerts, app_settings, idempotency_keys FROM gokari_app;
-- Migrations : exécutées avec le rôle propriétaire, jamais avec gokari_app.
REVOKE ALL ON knex_migrations, knex_migrations_lock FROM gokari_app;
