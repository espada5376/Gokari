export const ROLES = ['ADMIN', 'GESTIONNAIRE'] as const;
export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = ['ACTIVE', 'DISABLED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const PRODUCT_STATUSES = ['ACTIVE', 'ARCHIVED'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const CATALOG_STATUSES = ['ACTIVE', 'DISABLED'] as const;
export type CatalogStatus = (typeof CATALOG_STATUSES)[number];

export const UNIT_TYPES = ['PREDEFINED', 'CUSTOM'] as const;
export type UnitType = (typeof UNIT_TYPES)[number];

/** Mouvements ordinaires saisissables par un utilisateur (section 7). */
export const MOVEMENT_TYPES = ['ENTRY', 'EXIT', 'ADJUSTMENT'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const ALERT_STATUSES = ['ACTIVE', 'RESOLVED'] as const;
export type AlertStatus = (typeof ALERT_STATUSES)[number];

/**
 * Étapes d'une session (section 3) :
 * - MFA_REQUIRED : mot de passe vérifié, code TOTP attendu ;
 * - PASSWORD_CHANGE_REQUIRED : changement du mot de passe temporaire obligatoire ;
 * - MFA_SETUP_REQUIRED : configuration TOTP obligatoire (ADMIN) ;
 * - FULL : accès normal.
 */
export const SESSION_STAGES = [
  'MFA_REQUIRED',
  'PASSWORD_CHANGE_REQUIRED',
  'MFA_SETUP_REQUIRED',
  'FULL',
] as const;
export type SessionStage = (typeof SESSION_STAGES)[number];

/** Usernames réservés (section 3.8), comparés sans distinction de casse. */
export const RESERVED_USERNAMES = [
  'admin',
  'administrator',
  'root',
  'system',
  'support',
  'help',
  'security',
  'null',
  'undefined',
  'api',
] as const;

export const PREDEFINED_UNITS = [
  { name: 'Pièce', symbol: 'pcs' },
  { name: 'Kilogramme', symbol: 'kg' },
  { name: 'Gramme', symbol: 'g' },
  { name: 'Litre', symbol: 'L' },
  { name: 'Millilitre', symbol: 'mL' },
  { name: 'Mètre', symbol: 'm' },
  { name: 'Centimètre', symbol: 'cm' },
  { name: 'Carton', symbol: 'ctn' },
  { name: 'Paquet', symbol: 'pkt' },
  { name: 'Sac', symbol: 'sac' },
] as const;

export const DEFAULT_TIMEZONE = 'Africa/Lome';
export const CURRENCY = 'XOF';
/** Nombre maximal de connexions avec le mot de passe temporaire initial de l'ADMIN. */
export const ADMIN_TEMP_PASSWORD_MAX_USES = 3;

export const PAGINATION = { defaultLimit: 20, maxLimit: 100 } as const;
export const EXPORT_MAX_ROWS = 10_000;

export const SESSION_IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const SESSION_ABSOLUTE_TIMEOUT_MS = 12 * 60 * 60 * 1000;
export const TEMP_PASSWORD_TTL_MS = 72 * 60 * 60 * 1000;
export const LOGIN_RATE_LIMIT = { maxFailures: 30, windowMs: 15 * 60 * 1000 } as const;
export const RECOVERY_CODES_COUNT = 10;
