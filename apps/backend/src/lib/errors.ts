import { ERROR_CODES, type ErrorCode } from '@gokari/shared';
import type { ZodError } from 'zod';

export interface FieldIssue {
  field: string;
  message: string;
}

/** Erreur métier ou technique contrôlée, convertie en réponse API normalisée. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details: FieldIssue[] = [],
    public readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errors = {
  validation: (details: FieldIssue[], message = 'Certaines données sont invalides.') =>
    new AppError(400, ERROR_CODES.VALIDATION_ERROR, message, details),
  unauthenticated: () =>
    new AppError(
      401,
      ERROR_CODES.AUTHENTICATION_REQUIRED,
      'Veuillez vous connecter pour continuer.',
    ),
  sessionExpired: () =>
    new AppError(
      401,
      ERROR_CODES.SESSION_EXPIRED,
      'Votre session a expiré. Reconnectez-vous ; toute opération non confirmée n’a pas été enregistrée.',
    ),
  forbidden: (message = 'Vous n’avez pas la permission d’effectuer cette opération.') =>
    new AppError(403, ERROR_CODES.FORBIDDEN, message),
  notFound: (message = 'Ressource introuvable.') =>
    new AppError(404, ERROR_CODES.NOT_FOUND, message),
  conflict: (code: ErrorCode, message: string, extra: Record<string, unknown> = {}) =>
    new AppError(409, code, message, [], extra),
  unprocessable: (code: ErrorCode, message: string, extra: Record<string, unknown> = {}) =>
    new AppError(422, code, message, [], extra),
};

export function fromZod(error: ZodError): AppError {
  return errors.validation(
    error.issues.map((issue) => ({
      field: issue.path.join('.') || '_',
      message: issue.message,
    })),
  );
}

interface PgError {
  code?: string;
  constraint?: string;
  message?: string;
}

/**
 * Traduit les erreurs PostgreSQL connues en erreurs métier.
 * Les contraintes de la base sont le dernier rempart : le backend vérifie
 * normalement avant, mais une opération concurrente peut les déclencher.
 */
export function fromDatabase(err: unknown): AppError | null {
  const e = err as PgError;
  if (!e || typeof e !== 'object' || typeof e.code !== 'string') return null;
  const message = e.message ?? '';

  if (e.code === 'P0001') {
    if (message.includes('GOKARI_STOCK_MISMATCH')) {
      return errors.conflict(
        ERROR_CODES.CONFLICT,
        'Le stock a été modifié entre-temps. Rechargez puis réessayez.',
      );
    }
    if (message.includes('GOKARI_PRODUCT_ARCHIVED')) {
      return errors.conflict(ERROR_CODES.PRODUCT_ARCHIVED, 'Ce produit est archivé.');
    }
    if (message.includes('GOKARI_UNIT_LOCKED')) {
      return errors.conflict(ERROR_CODES.UNIT_LOCKED, 'Cette unité ne peut plus être modifiée.');
    }
    if (message.includes('GOKARI_UNIT_PREDEFINED')) {
      return errors.conflict(ERROR_CODES.UNIT_PREDEFINED, 'Les unités prédéfinies sont protégées.');
    }
    if (message.includes('GOKARI_IMMUTABLE') || message.includes('GOKARI_STOCK_DIRECT_WRITE')) {
      return errors.conflict(ERROR_CODES.CONFLICT, 'Cette donnée ne peut pas être modifiée.');
    }
    if (message.includes('GOKARI_NOT_FOUND')) return errors.notFound();
  }
  if (e.code === '23505') {
    switch (e.constraint) {
      case 'sku_registry_pkey':
      case 'products_sku_normalized_key':
        return errors.conflict(ERROR_CODES.SKU_TAKEN, 'Ce SKU est déjà utilisé ou réservé.');
      case 'categories_name_ci':
      case 'units_name_ci':
        return errors.conflict(ERROR_CODES.NAME_TAKEN, 'Ce nom est déjà utilisé.');
      case 'units_symbol_ci':
        return errors.conflict(ERROR_CODES.SYMBOL_TAKEN, 'Ce symbole est déjà utilisé.');
      case 'users_username_normalized_key':
        return errors.conflict(ERROR_CODES.USERNAME_TAKEN, 'Ce username est déjà utilisé.');
      default:
        return errors.conflict(
          ERROR_CODES.CONFLICT,
          'Cette opération entre en conflit avec une donnée existante.',
        );
    }
  }
  if (e.code === '23503') {
    return errors.conflict(
      ERROR_CODES.RESOURCE_IN_USE,
      'Cette ressource est référencée et ne peut pas être supprimée.',
    );
  }
  if (e.code === '23514' && e.constraint === 'stock_movements_stock_after_check') {
    return errors.unprocessable(
      ERROR_CODES.INSUFFICIENT_STOCK,
      'Stock insuffisant pour cette opération.',
    );
  }
  if (e.code === '40P01' || e.code === '40001' || e.code === '55P03') {
    return errors.conflict(ERROR_CODES.CONFLICT, 'Opération concurrente détectée. Réessayez.');
  }
  return null;
}
