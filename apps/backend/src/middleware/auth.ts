import type { NextFunction, Request, Response } from 'express';
import { ERROR_CODES, type SessionStage } from '@gokari/shared';
import { db } from '../db/knex';
import { auditRefusal } from '../lib/audit';
import { AppError, errors } from '../lib/errors';
import { SESSION_COOKIE } from '../session/cookie';
import type { SessionUser } from '../types';

export async function findSessionUser(userId: string): Promise<SessionUser | undefined> {
  const row = await db()('users')
    .select('id', 'username', 'full_name', 'role', 'status', 'mfa_enabled', 'must_change_password')
    .where({ id: userId })
    .first();
  if (!row) return undefined;
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role,
    status: row.status,
    mfaEnabled: row.mfa_enabled,
    mustChangePassword: row.must_change_password,
  };
}

/** Charge l'utilisateur de la session ; une session d'un compte désactivé est détruite. */
export async function loadUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const userId = req.session?.userId;
  if (!userId) return next();
  const user = await findSessionUser(userId);
  if (!user || user.status !== 'ACTIVE') {
    await new Promise<void>((resolve) => req.session.destroy(() => resolve()));
    return next();
  }
  req.user = user;
  next();
}

function hadSessionCookie(req: Request): boolean {
  return (req.get('Cookie') ?? '')
    .split(';')
    .some((c) => c.trim().startsWith(`${SESSION_COOKIE}=`));
}

/**
 * Exige une session authentifiée à l'une des étapes indiquées (FULL par défaut).
 * Les étapes intermédiaires (changement de mot de passe, MFA) n'ouvrent que
 * les routes qui leur sont dédiées.
 */
export function requireAuth(...stages: SessionStage[]) {
  const allowed = stages.length > 0 ? stages : (['FULL'] as SessionStage[]);
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !req.session.stage) {
      return next(hadSessionCookie(req) ? errors.sessionExpired() : errors.unauthenticated());
    }
    if (!allowed.includes(req.session.stage)) {
      return next(
        new AppError(
          403,
          ERROR_CODES.SESSION_STAGE_INVALID,
          'Terminez d’abord l’étape de sécurité demandée.',
          [],
          {
            stage: req.session.stage,
          },
        ),
      );
    }
    next();
  };
}

/** Réservé à l'ADMIN ; les refus sont journalisés (3.9, 13.5). */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role === 'ADMIN') return next();
  void auditRefusal(req, {
    action: 'PERMISSION_DENIED',
    resourceType: 'http_request',
    details: { method: req.method, path: req.originalUrl.split('?')[0], requiredRole: 'ADMIN' },
  });
  next(errors.forbidden());
}
