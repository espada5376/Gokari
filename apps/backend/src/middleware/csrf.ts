import type { NextFunction, Request, Response } from 'express';
import { ERROR_CODES } from '@gokari/shared';
import { auditRefusal } from '../lib/audit';
import { safeEqual } from '../lib/crypto';
import { AppError } from '../lib/errors';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
export const CSRF_HEADER = 'X-CSRF-Token';
export const CLIENT_HEADER = 'X-Requested-With';

/**
 * Protection CSRF en deux niveaux (3.6.2, 14.7) :
 * 1. toute mutation exige l'en-tête personnalisé X-Requested-With: GOKARI
 *    (impossible à envoyer depuis un autre site sans pré-requête CORS, refusée) ;
 * 2. toute mutation authentifiée exige le jeton synchroniseur de la session.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) return next();
  const clientHeader = req.get(CLIENT_HEADER);
  const sessionToken = req.session?.userId ? req.session.csrfToken : undefined;
  const provided = req.get(CSRF_HEADER);
  const valid =
    clientHeader === 'GOKARI' &&
    (!req.session?.userId ||
      (sessionToken !== undefined && provided !== undefined && safeEqual(provided, sessionToken)));
  if (valid) return next();
  void auditRefusal(req, {
    action: 'CSRF_REJECTED',
    resourceType: 'http_request',
    details: { method: req.method, path: req.path },
  });
  next(
    new AppError(
      403,
      ERROR_CODES.CSRF_INVALID,
      'Requête refusée (protection CSRF). Rechargez la page.',
    ),
  );
}
