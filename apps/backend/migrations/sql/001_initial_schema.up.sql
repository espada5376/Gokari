-- =====================================================================
-- GOKARI — Schéma initial (spécification v0.4)
-- PostgreSQL >= 13 (gen_random_uuid intégré).
--
-- Principe : les invariants critiques sont garantis par la base de données
-- en plus du backend (18.3.3) : stock jamais négatif, mouvements immuables,
-- journal d'audit append-only, unicité de l'ADMIN, unicité de l'alerte
-- active, réservation définitive des SKU, absence de suppression en cascade.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Fonctions utilitaires
-- ---------------------------------------------------------------------

CREATE FUNCTION gokari_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE FUNCTION gokari_forbid_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'GOKARI_IMMUTABLE: % interdit sur %', TG_OP, TG_TABLE_NAME
    USING ERRCODE = 'P0001';
END $$;

-- ---------------------------------------------------------------------
-- Paramètres de l'installation (section 12) — une seule ligne.
-- ---------------------------------------------------------------------

CREATE TABLE app_settings (
  id                  smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name        varchar(150) NOT NULL CHECK (length(btrim(company_name)) > 0),
  timezone            varchar(64)  NOT NULL DEFAULT 'Africa/Lome',
  currency            char(3)      NOT NULL DEFAULT 'XOF' CHECK (currency = 'XOF'),
  date_format         varchar(20)  NOT NULL DEFAULT 'dd/MM/yyyy',
  time_format         varchar(20)  NOT NULL DEFAULT 'HH:mm',
  decimal_separator   varchar(1)   NOT NULL DEFAULT ',' CHECK (decimal_separator IN (',', '.')),
  thousands_separator varchar(1)   NOT NULL DEFAULT ' ' CHECK (thousands_separator IN (' ', '.', ',', '')),
  version             integer      NOT NULL DEFAULT 1 CHECK (version >= 1),
  initialized_at      timestamptz,
  updated_at          timestamptz  NOT NULL DEFAULT now(),
  updated_by          uuid,
  CHECK (decimal_separator <> thousands_separator)
);

CREATE TRIGGER app_settings_no_delete BEFORE DELETE ON app_settings
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();

-- ---------------------------------------------------------------------
-- Utilisateurs (section 3)
-- ---------------------------------------------------------------------

CREATE TABLE users (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username                  varchar(30)  NOT NULL,
  username_normalized       varchar(30)  NOT NULL UNIQUE,
  full_name                 varchar(150) NOT NULL,
  email                     varchar(254),
  phone                     varchar(20),
  role                      varchar(20)  NOT NULL CHECK (role IN ('ADMIN', 'GESTIONNAIRE')),
  status                    varchar(10)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  password_hash             text         NOT NULL,
  must_change_password      boolean      NOT NULL DEFAULT true,
  temp_password_expires_at  timestamptz,
  temp_password_used_at     timestamptz,
  mfa_enabled               boolean      NOT NULL DEFAULT false,
  mfa_secret_enc            text,
  mfa_pending_secret_enc    text,
  mfa_last_used_step        bigint,
  created_at                timestamptz  NOT NULL DEFAULT now(),
  updated_at                timestamptz  NOT NULL DEFAULT now(),
  created_by                uuid REFERENCES users (id) ON DELETE RESTRICT,
  CHECK (username_normalized = lower(username)),
  CHECK (NOT mfa_enabled OR mfa_secret_enc IS NOT NULL),
  CHECK (role = 'GESTIONNAIRE' OR status = 'ACTIVE')
);

-- Un seul compte ADMIN (2.3).
CREATE UNIQUE INDEX users_single_admin ON users (role) WHERE role = 'ADMIN';

CREATE FUNCTION gokari_users_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id <> OLD.id OR NEW.username <> OLD.username THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: identifiant et username immuables' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.role <> OLD.role THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: le rôle est immuable' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER users_guard BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION gokari_users_guard();
CREATE TRIGGER users_touch BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION gokari_touch_updated_at();
-- Suppression définitive des comptes interdite dans le MVP (3.2.3).
CREATE TRIGGER users_no_delete BEFORE DELETE ON users
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();

CREATE TABLE mfa_recovery_codes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  code_hash       char(64) NOT NULL UNIQUE,
  created_at      timestamptz NOT NULL DEFAULT now(),
  used_at         timestamptz,
  invalidated_at  timestamptz
);
CREATE INDEX mfa_recovery_codes_user ON mfa_recovery_codes (user_id)
  WHERE used_at IS NULL AND invalidated_at IS NULL;

-- Sessions serveur (express-session, stockage PostgreSQL) — 3.6.
CREATE TABLE user_sessions (
  sid                  varchar(128) PRIMARY KEY,
  -- Identifiant public : le sid (secret de session) n'est jamais exposé par l'API.
  public_id            uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  user_id              uuid REFERENCES users (id) ON DELETE RESTRICT,
  data                 jsonb        NOT NULL,
  ip                   varchar(64),
  user_agent           varchar(512),
  created_at           timestamptz  NOT NULL DEFAULT now(),
  last_activity_at     timestamptz  NOT NULL DEFAULT now(),
  absolute_expires_at  timestamptz  NOT NULL,
  ended_at             timestamptz,
  end_reason           varchar(20) CHECK (end_reason IN
                         ('LOGOUT', 'EXPIRED', 'REVOKED', 'PASSWORD_RESET', 'PASSWORD_CHANGED', 'ACCOUNT_DISABLED')),
  CHECK ((ended_at IS NULL) = (end_reason IS NULL))
);
CREATE INDEX user_sessions_active_user ON user_sessions (user_id) WHERE ended_at IS NULL;
CREATE INDEX user_sessions_ended ON user_sessions (ended_at) WHERE ended_at IS NOT NULL;

-- Limitation des tentatives de connexion par IP (3.4.4).
CREATE TABLE auth_failures (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip           varchar(64) NOT NULL,
  occurred_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_failures_ip_time ON auth_failures (ip, occurred_at);

-- ---------------------------------------------------------------------
-- Journal d'audit append-only (sections 3.9 et 13)
-- ---------------------------------------------------------------------

CREATE TABLE audit_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  occurred_at     timestamptz NOT NULL DEFAULT clock_timestamp(),
  actor_type      varchar(10) NOT NULL CHECK (actor_type IN ('USER', 'SYSTEM', 'ANONYMOUS')),
  actor_user_id   uuid REFERENCES users (id) ON DELETE RESTRICT,
  actor_label     varchar(64),
  action          varchar(64) NOT NULL,
  resource_type   varchar(40) NOT NULL,
  resource_id     varchar(64),
  result          varchar(10) NOT NULL CHECK (result IN ('SUCCESS', 'REFUSED', 'FAILURE')),
  correlation_id  varchar(64),
  ip              varchar(64),
  details         jsonb NOT NULL DEFAULT '{}'::jsonb,
  CHECK (actor_type <> 'USER' OR actor_user_id IS NOT NULL)
);
CREATE INDEX audit_events_time ON audit_events (occurred_at DESC, id);
CREATE INDEX audit_events_actor ON audit_events (actor_user_id, occurred_at DESC);
CREATE INDEX audit_events_action ON audit_events (action, occurred_at DESC);
CREATE INDEX audit_events_resource ON audit_events (resource_type, resource_id);

CREATE TRIGGER audit_events_append_only BEFORE UPDATE OR DELETE ON audit_events
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();
CREATE TRIGGER audit_events_no_truncate BEFORE TRUNCATE ON audit_events
  FOR EACH STATEMENT EXECUTE FUNCTION gokari_forbid_change();

-- ---------------------------------------------------------------------
-- Catégories (section 5)
-- ---------------------------------------------------------------------

CREATE TABLE categories (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         varchar(100) NOT NULL CHECK (length(name) >= 2),
  description  varchar(500),
  status       varchar(10)  NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  created_at   timestamptz  NOT NULL DEFAULT now(),
  updated_at   timestamptz  NOT NULL DEFAULT now(),
  created_by   uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT
);
-- Unicité insensible à la casse, noms désactivés compris (5.3.3).
CREATE UNIQUE INDEX categories_name_ci ON categories (lower(name));
CREATE TRIGGER categories_touch BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION gokari_touch_updated_at();

-- Trace permanente de toute association catégorie/produit (5.8.2) :
-- une catégorie déjà utilisée ne peut plus être supprimée, même si le
-- produit a été supprimé. La clé étrangère RESTRICT le garantit en base.
CREATE TABLE category_usages (
  category_id    uuid NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  product_id     uuid NOT NULL,
  first_used_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (category_id, product_id)
);
CREATE TRIGGER category_usages_append_only BEFORE UPDATE OR DELETE ON category_usages
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();

-- ---------------------------------------------------------------------
-- Unités de mesure (section 6)
-- ---------------------------------------------------------------------

CREATE TABLE units (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        varchar(50) NOT NULL CHECK (length(name) >= 2),
  symbol      varchar(10) NOT NULL CHECK (length(symbol) >= 1),
  unit_type   varchar(10) NOT NULL CHECK (unit_type IN ('PREDEFINED', 'CUSTOM')),
  status      varchar(10) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES users (id) ON DELETE RESTRICT,
  CHECK (unit_type = 'CUSTOM' OR status = 'ACTIVE'),
  CHECK (unit_type = 'PREDEFINED' OR created_by IS NOT NULL)
);
CREATE UNIQUE INDEX units_name_ci ON units (lower(name));
CREATE UNIQUE INDEX units_symbol_ci ON units (lower(symbol));

CREATE FUNCTION gokari_units_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.unit_type = 'PREDEFINED' THEN
      RAISE EXCEPTION 'GOKARI_UNIT_PREDEFINED: unité prédéfinie protégée' USING ERRCODE = 'P0001';
    END IF;
    RETURN OLD;
  END IF;
  IF OLD.unit_type = 'PREDEFINED' OR NEW.unit_type <> OLD.unit_type THEN
    RAISE EXCEPTION 'GOKARI_UNIT_PREDEFINED: unité prédéfinie protégée' USING ERRCODE = 'P0001';
  END IF;
  IF (NEW.name <> OLD.name OR NEW.symbol <> OLD.symbol)
     AND EXISTS (SELECT 1 FROM products WHERE unit_id = OLD.id) THEN
    RAISE EXCEPTION 'GOKARI_UNIT_LOCKED: unité utilisée par un produit' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TABLE unit_usages (
  unit_id        uuid NOT NULL REFERENCES units (id) ON DELETE RESTRICT,
  product_id     uuid NOT NULL,
  first_used_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (unit_id, product_id)
);
CREATE TRIGGER unit_usages_append_only BEFORE UPDATE OR DELETE ON unit_usages
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();

-- ---------------------------------------------------------------------
-- Produits (section 4)
-- ---------------------------------------------------------------------

-- Réservation définitive des SKU, y compris après suppression (4.4.2).
CREATE TABLE sku_registry (
  sku_normalized  varchar(50) PRIMARY KEY,
  sku             varchar(50) NOT NULL,
  product_id      uuid NOT NULL,
  registered_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (sku_normalized = lower(sku))
);
CREATE TRIGGER sku_registry_append_only BEFORE UPDATE OR DELETE ON sku_registry
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();

CREATE TABLE products (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            varchar(150)  NOT NULL CHECK (length(name) >= 2),
  sku             varchar(50)   NOT NULL,
  sku_normalized  varchar(50)   NOT NULL UNIQUE REFERENCES sku_registry (sku_normalized) ON DELETE RESTRICT,
  description     varchar(1000),
  category_id     uuid NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  unit_id         uuid NOT NULL REFERENCES units (id) ON DELETE RESTRICT,
  min_threshold   numeric(12, 3) CHECK (min_threshold >= 0),
  quantity        numeric(12, 3) NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  status          varchar(10)   NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ARCHIVED')),
  created_at      timestamptz   NOT NULL DEFAULT now(),
  updated_at      timestamptz   NOT NULL DEFAULT now(),
  created_by      uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  CHECK (sku_normalized = lower(sku))
);
CREATE INDEX products_category ON products (category_id);
CREATE INDEX products_unit ON products (unit_id);
CREATE INDEX products_status_name ON products (status, name);

CREATE TRIGGER units_guard BEFORE UPDATE OR DELETE ON units
  FOR EACH ROW EXECUTE FUNCTION gokari_units_guard();
CREATE TRIGGER units_touch BEFORE UPDATE ON units
  FOR EACH ROW EXECUTE FUNCTION gokari_touch_updated_at();

CREATE FUNCTION gokari_products_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Stock initial toujours nul : il se constitue par un mouvement ENTRY (4.3.3).
    IF NEW.quantity <> 0 THEN
      RAISE EXCEPTION 'GOKARI_STOCK_DIRECT_WRITE: stock initial non nul interdit' USING ERRCODE = 'P0001';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.id <> OLD.id OR NEW.sku <> OLD.sku OR NEW.sku_normalized <> OLD.sku_normalized THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: identifiant et SKU immuables' USING ERRCODE = 'P0001';
  END IF;
  -- La quantité ne change que par l'insertion d'un mouvement (4.6.5).
  IF NEW.quantity <> OLD.quantity
     AND coalesce(current_setting('gokari.stock_write', true), 'off') <> 'on' THEN
    RAISE EXCEPTION 'GOKARI_STOCK_DIRECT_WRITE: modification directe du stock interdite' USING ERRCODE = 'P0001';
  END IF;
  -- Unité immuable dès le premier mouvement (4.6.4).
  IF NEW.unit_id <> OLD.unit_id
     AND EXISTS (SELECT 1 FROM stock_movements WHERE product_id = OLD.id) THEN
    RAISE EXCEPTION 'GOKARI_UNIT_LOCKED: unité immuable après le premier mouvement' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER products_guard BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION gokari_products_guard();
CREATE TRIGGER products_touch BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION gokari_touch_updated_at();

CREATE FUNCTION gokari_products_track_usage() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' OR NEW.category_id <> OLD.category_id THEN
    INSERT INTO category_usages (category_id, product_id) VALUES (NEW.category_id, NEW.id)
      ON CONFLICT DO NOTHING;
  END IF;
  IF TG_OP = 'INSERT' OR NEW.unit_id <> OLD.unit_id THEN
    INSERT INTO unit_usages (unit_id, product_id) VALUES (NEW.unit_id, NEW.id)
      ON CONFLICT DO NOTHING;
  END IF;
  RETURN NULL;
END $$;

CREATE TRIGGER products_track_usage AFTER INSERT OR UPDATE OF category_id, unit_id ON products
  FOR EACH ROW EXECUTE FUNCTION gokari_products_track_usage();

-- ---------------------------------------------------------------------
-- Mouvements de stock (section 7)
-- ---------------------------------------------------------------------

CREATE TABLE stock_movements (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_no           bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  product_id            uuid NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  movement_type         varchar(20) NOT NULL CHECK (movement_type IN ('ENTRY', 'EXIT', 'ADJUSTMENT')),
  -- Quantité saisie : positive pour ENTRY/EXIT, signée pour ADJUSTMENT.
  quantity              numeric(12, 3) NOT NULL,
  -- Variation appliquée au stock (signée).
  delta                 numeric(12, 3) NOT NULL,
  stock_before          numeric(12, 3) NOT NULL CHECK (stock_before >= 0),
  stock_after           numeric(12, 3) NOT NULL CHECK (stock_after >= 0),
  reason                varchar(500),
  author_id             uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  created_at            timestamptz NOT NULL DEFAULT clock_timestamp(),
  -- Snapshots descriptifs (INC-006) : jamais modifiés rétroactivement.
  product_name          varchar(150) NOT NULL,
  product_sku           varchar(50)  NOT NULL,
  category_id           uuid NOT NULL,
  category_name         varchar(100) NOT NULL,
  unit_id               uuid NOT NULL,
  unit_name             varchar(50)  NOT NULL,
  unit_symbol           varchar(10)  NOT NULL,
  -- Références réservées aux compensations et ajustements d'inventaire (à venir).
  original_movement_id  uuid REFERENCES stock_movements (id) ON DELETE RESTRICT,
  inventory_id          uuid,
  idempotency_key       varchar(100),
  CHECK (stock_after = stock_before + delta),
  CHECK (
    (movement_type = 'ENTRY' AND quantity > 0 AND delta = quantity) OR
    (movement_type = 'EXIT' AND quantity > 0 AND delta = -quantity) OR
    (movement_type = 'ADJUSTMENT' AND quantity <> 0 AND delta = quantity)
  ),
  CHECK (movement_type <> 'ADJUSTMENT' OR (reason IS NOT NULL AND length(btrim(reason)) > 0)),
  CHECK (reason IS NULL OR length(btrim(reason)) > 0)
);
CREATE INDEX stock_movements_product ON stock_movements (product_id, sequence_no);
CREATE INDEX stock_movements_time ON stock_movements (created_at DESC, sequence_no DESC);
CREATE INDEX stock_movements_author ON stock_movements (author_id, created_at DESC);
CREATE UNIQUE INDEX stock_movements_idempotency ON stock_movements (author_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- Immutabilité des mouvements validés (7.10).
CREATE TRIGGER stock_movements_immutable BEFORE UPDATE OR DELETE ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION gokari_forbid_change();
CREATE TRIGGER stock_movements_no_truncate BEFORE TRUNCATE ON stock_movements
  FOR EACH STATEMENT EXECUTE FUNCTION gokari_forbid_change();

CREATE FUNCTION gokari_movements_check_product() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
  v_status   varchar(10);
  v_quantity numeric(12, 3);
BEGIN
  -- Verrou du produit (le backend l'a normalement déjà pris : no-op).
  SELECT status, quantity INTO v_status, v_quantity
    FROM products WHERE id = NEW.product_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'GOKARI_NOT_FOUND: produit introuvable' USING ERRCODE = 'P0001';
  END IF;
  IF v_status <> 'ACTIVE' THEN
    RAISE EXCEPTION 'GOKARI_PRODUCT_ARCHIVED: produit archivé' USING ERRCODE = 'P0001';
  END IF;
  IF v_quantity <> NEW.stock_before THEN
    RAISE EXCEPTION 'GOKARI_STOCK_MISMATCH: stock avant incohérent (attendu %, reçu %)',
      v_quantity, NEW.stock_before USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER stock_movements_check_product BEFORE INSERT ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION gokari_movements_check_product();

-- Application atomique du mouvement au stock courant.
CREATE FUNCTION gokari_movements_apply() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('gokari.stock_write', 'on', true);
  UPDATE products SET quantity = NEW.stock_after
   WHERE id = NEW.product_id AND quantity = NEW.stock_before;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'GOKARI_STOCK_MISMATCH: stock modifié en concurrence' USING ERRCODE = 'P0001';
  END IF;
  PERFORM set_config('gokari.stock_write', 'off', true);
  RETURN NULL;
END $$;

CREATE TRIGGER stock_movements_apply AFTER INSERT ON stock_movements
  FOR EACH ROW EXECUTE FUNCTION gokari_movements_apply();

-- ---------------------------------------------------------------------
-- Alertes de stock (section 9)
-- ---------------------------------------------------------------------

CREATE TABLE stock_alerts (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- SET NULL : l'alerte historique survit à la suppression définitive
  -- d'un produit sans mouvement ; les snapshots restent consultables.
  product_id              uuid REFERENCES products (id) ON DELETE SET NULL,
  product_name            varchar(150) NOT NULL,
  product_sku             varchar(50)  NOT NULL,
  unit_symbol             varchar(10)  NOT NULL,
  status                  varchar(10)  NOT NULL CHECK (status IN ('ACTIVE', 'RESOLVED')),
  quantity_at_detection   numeric(12, 3) NOT NULL,
  threshold_at_detection  numeric(12, 3) NOT NULL,
  detected_at             timestamptz NOT NULL DEFAULT clock_timestamp(),
  resolved_at             timestamptz,
  resolution_reason       varchar(30) CHECK (resolution_reason IN
                            ('STOCK_ABOVE_THRESHOLD', 'THRESHOLD_REMOVED', 'PRODUCT_ARCHIVED', 'PRODUCT_DELETED')),
  CHECK ((status = 'ACTIVE' AND resolved_at IS NULL AND resolution_reason IS NULL)
      OR (status = 'RESOLVED' AND resolved_at IS NOT NULL AND resolution_reason IS NOT NULL)),
  CHECK (status = 'RESOLVED' OR product_id IS NOT NULL)
);
-- Un produit ne possède jamais plus d'une alerte ACTIVE (9.5).
CREATE UNIQUE INDEX stock_alerts_one_active ON stock_alerts (product_id) WHERE status = 'ACTIVE';
CREATE INDEX stock_alerts_time ON stock_alerts (detected_at DESC);

-- Une alerte RESOLVED ne revient jamais à ACTIVE et ne se supprime pas (9.4, 9.10).
CREATE FUNCTION gokari_alerts_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: suppression d''alerte interdite' USING ERRCODE = 'P0001';
  END IF;
  IF OLD.status = 'RESOLVED' AND NEW.product_id IS NOT DISTINCT FROM OLD.product_id THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: alerte résolue immuable' USING ERRCODE = 'P0001';
  END IF;
  IF OLD.status = 'RESOLVED' AND NEW.status <> 'RESOLVED' THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: réactivation d''alerte interdite' USING ERRCODE = 'P0001';
  END IF;
  IF NEW.quantity_at_detection <> OLD.quantity_at_detection
     OR NEW.threshold_at_detection <> OLD.threshold_at_detection
     OR NEW.detected_at <> OLD.detected_at THEN
    RAISE EXCEPTION 'GOKARI_IMMUTABLE: données de détection immuables' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER stock_alerts_guard BEFORE UPDATE OR DELETE ON stock_alerts
  FOR EACH ROW EXECUTE FUNCTION gokari_alerts_guard();

/*
 * Recalcul de l'alerte d'un produit, à appeler dans la transaction qui a
 * modifié le stock, le seuil ou le statut, APRÈS verrouillage du produit.
 * Retourne l'action effectuée : CREATED, RESOLVED ou NONE.
 */
CREATE FUNCTION gokari_recalc_alert(p_product_id uuid)
RETURNS TABLE (action text, alert_id uuid)
LANGUAGE plpgsql AS $$
DECLARE
  v_product  products%ROWTYPE;
  v_symbol   varchar(10);
  v_active   uuid;
  v_should   boolean;
  v_reason   varchar(30);
BEGIN
  SELECT * INTO v_product FROM products WHERE id = p_product_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'GOKARI_NOT_FOUND: produit introuvable' USING ERRCODE = 'P0001';
  END IF;
  SELECT id INTO v_active FROM stock_alerts
   WHERE product_id = p_product_id AND status = 'ACTIVE' FOR UPDATE;

  v_should := v_product.status = 'ACTIVE'
              AND v_product.min_threshold IS NOT NULL
              AND v_product.quantity <= v_product.min_threshold;

  IF v_should AND v_active IS NULL THEN
    SELECT symbol INTO v_symbol FROM units WHERE id = v_product.unit_id;
    INSERT INTO stock_alerts (product_id, product_name, product_sku, unit_symbol, status,
                              quantity_at_detection, threshold_at_detection)
    VALUES (v_product.id, v_product.name, v_product.sku, v_symbol, 'ACTIVE',
            v_product.quantity, v_product.min_threshold)
    RETURNING id INTO v_active;
    RETURN QUERY SELECT 'CREATED'::text, v_active;
  ELSIF NOT v_should AND v_active IS NOT NULL THEN
    v_reason := CASE
      WHEN v_product.status <> 'ACTIVE' THEN 'PRODUCT_ARCHIVED'
      WHEN v_product.min_threshold IS NULL THEN 'THRESHOLD_REMOVED'
      ELSE 'STOCK_ABOVE_THRESHOLD' END;
    UPDATE stock_alerts SET status = 'RESOLVED', resolved_at = clock_timestamp(),
                            resolution_reason = v_reason
     WHERE id = v_active;
    RETURN QUERY SELECT 'RESOLVED'::text, v_active;
  ELSE
    RETURN QUERY SELECT 'NONE'::text, v_active;
  END IF;
END $$;

-- ---------------------------------------------------------------------
-- Idempotence des opérations critiques (MISS-002, 7.12)
-- ---------------------------------------------------------------------

CREATE TABLE idempotency_keys (
  user_id          uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  operation        varchar(50) NOT NULL,
  idem_key         varchar(100) NOT NULL,
  request_hash     char(64) NOT NULL,
  response_status  smallint,
  response_body    jsonb,
  created_at       timestamptz NOT NULL DEFAULT now(),
  completed_at     timestamptz,
  PRIMARY KEY (user_id, operation, idem_key)
);

-- ---------------------------------------------------------------------
-- Unités prédéfinies (6.3.1)
-- ---------------------------------------------------------------------

INSERT INTO units (name, symbol, unit_type) VALUES
  ('Pièce', 'pcs', 'PREDEFINED'),
  ('Kilogramme', 'kg', 'PREDEFINED'),
  ('Gramme', 'g', 'PREDEFINED'),
  ('Litre', 'L', 'PREDEFINED'),
  ('Millilitre', 'mL', 'PREDEFINED'),
  ('Mètre', 'm', 'PREDEFINED'),
  ('Centimètre', 'cm', 'PREDEFINED'),
  ('Carton', 'ctn', 'PREDEFINED'),
  ('Paquet', 'pkt', 'PREDEFINED'),
  ('Sac', 'sac', 'PREDEFINED')
ON CONFLICT DO NOTHING;
