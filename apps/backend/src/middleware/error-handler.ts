import type { NextFunction, Request, Response } from 'express';
import { ERROR_CODES, type ApiErrorBody } from '@gokari/shared';
import { auditRefusal } from '../lib/audit';
import { AppError, fromDatabase } from '../lib/errors';
import { logger } from '../lib/logger';
import { captureException } from '../lib/sentry';

/** Statuts métier dont le refus est journalisé lorsqu'une cible d'audit est connue. */
const AUDITED_REFUSALS = new Set([403, 409, 422]);

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, ERROR_CODES.NOT_FOUND, 'Route introuvable.'));
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  let appError = err instanceof AppError ? err : fromDatabase(err);

  // Corps JSON mal formé
  if (!appError && (err as { type?: string })?.type === 'entity.parse.failed') {
    appError = new AppError(
      400,
      ERROR_CODES.VALIDATION_ERROR,
      'Le corps de la requête n’est pas un JSON valide.',
    );
  }
  if (!appError && (err as { type?: string })?.type === 'entity.too.large') {
    appError = new AppError(413, ERROR_CODES.VALIDATION_ERROR, 'La requête est trop volumineuse.');
  }

  if (!appError) {
    logger.error('unexpected_error', {
      correlationId: req.ctx?.correlationId,
      method: req.method,
      path: req.path,
      error: (err as Error)?.message,
      stack: (err as Error)?.stack,
    });
    captureException(err, req.ctx?.correlationId);
    appError = new AppError(
      500,
      ERROR_CODES.INTERNAL_ERROR,
      'Une erreur inattendue est survenue. Communiquez l’identifiant de corrélation au support.',
    );
  }

  if (AUDITED_REFUSALS.has(appError.status) && req.auditTarget) {
    void auditRefusal(req, {
      ...req.auditTarget,
      details: { code: appError.code, ...appError.extra },
    });
  }

  const body: ApiErrorBody & { error: { extra?: Record<string, unknown> } } = {
    success: false,
    error: {
      code: appError.code,
      message: appError.message,
      details: appError.details,
      correlationId: req.ctx?.correlationId,
      ...(Object.keys(appError.extra).length > 0 ? { extra: appError.extra } : {}),
    },
    meta: null,
  };
  if (res.headersSent) return;
  res.status(appError.status).json(body);
}
