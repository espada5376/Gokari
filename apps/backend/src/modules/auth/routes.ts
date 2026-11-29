import { Router, type Request } from 'express';
import {
  ADMIN_TEMP_PASSWORD_MAX_USES,
  ERROR_CODES,
  LOGIN_RATE_LIMIT,
  changePasswordSchema,
  loginSchema,
  mfaVerifySchema,
  totpCodeSchema,
} from '@gokari/shared';
import { z } from 'zod';
import { db } from '../../db/knex';
import { writeAudit } from '../../lib/audit';
import { randomToken } from '../../lib/crypto';
import { AppError, errors } from '../../lib/errors';
import { ok, parse } from '../../lib/http';
import {
  assertPasswordPolicy,
  dummyVerify,
  hashPassword,
  verifyPassword,
} from '../../lib/passwords';
import { requireAuth } from '../../middleware/auth';
import { SESSION_COOKIE, cookieOptions } from '../../session/cookie';
import { endUserSessions } from '../../session/pg-store';
import { consumeRecoveryCode, consumeTotp, regenerateRecoveryCodes, startSetup } from './mfa';
import { destroySession, nextStage, regenerateSession, saveSession } from './stage';

const MAX_MFA_FAILURES = 5;
export const authRouter = Router();

async function sessionPayload(req: Request) {
  if (!req.session.userId || !req.session.stage) return { authenticated: false as const };
  const user = await db()('users')
    .select('id', 'username', 'full_name', 'email', 'phone', 'role', 'mfa_enabled')
    .where({ id: req.session.userId })
    .first();
  return {
    authenticated: true as const,
    stage: req.session.stage,
    csrfToken: req.session.csrfToken,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      mfaEnabled: user.mfa_enabled,
    },
  };
}

function hadCookie(req: Request) {
  return (req.get('Cookie') ?? '').includes(`${SESSION_COOKIE}=`);
}

authRouter.get('/me', async (req, res) => {
  if (!req.user) return ok(res, { authenticated: false, sessionExpired: hadCookie(req) });
  ok(res, await sessionPayload(req));
});

authRouter.post('/login', async (req, res) => {
  const input = parse(loginSchema, req.body);
  const k = db();
  const ip = req.ctx.ip ?? 'inconnue';
  const attempted = input.username.toLowerCase();

  const recent = await k('auth_failures')
    .where({ ip })
    .where(
      'occurred_at',
      '>',
      k.raw(`now() - (? * interval '1 millisecond')`, [LOGIN_RATE_LIMIT.windowMs]),
    )
    .count<{ count: string }[]>({ count: '*' });
  if (Number(recent[0]?.count ?? 0) >= LOGIN_RATE_LIMIT.maxFailures) {
    await writeAudit(k, req.ctx, {
      actor: { type: 'ANONYMOUS' },
      action: 'LOGIN_RATE_LIMITED',
      resourceType: 'session',
      result: 'REFUSED',
      details: { username: attempted },
    });
    throw new AppError(
      429,
      ERROR_CODES.RATE_LIMITED,
      'Trop de tentatives de connexion. Réessayez dans quelques minutes.',
    );
  }

  const user = await k('users').where({ username_normalized: attempted }).first();
  let valid = false;
  if (user) valid = await verifyPassword(user.password_hash, input.password);
  else await dummyVerify(input.password);

  const refuse = async (reason: string, error: AppError) => {
    await k('auth_failures').insert({ ip });
    await writeAudit(k, req.ctx, {
      actor: user ? { type: 'USER', userId: user.id, label: user.username } : { type: 'ANONYMOUS' },
      action: 'LOGIN_FAILED',
      resourceType: 'session',
      result: 'REFUSED',
      details: { username: attempted, reason },
    });
    throw error;
  };
  // Message générique : ne révèle ni l'existence du username ni le statut du compte (3.4.4).
  const generic = new AppError(401, ERROR_CODES.INVALID_CREDENTIALS, 'Identifiants invalides.');
  if (!user || !valid) return refuse(user ? 'BAD_PASSWORD' : 'UNKNOWN_USERNAME', generic);
  if (user.status !== 'ACTIVE') return refuse('ACCOUNT_DISABLED', generic);

  if (user.must_change_password) {
    const expired =
      user.temp_password_expires_at &&
      new Date(user.temp_password_expires_at).getTime() < Date.now();
    const maxUses = user.role === 'ADMIN' ? ADMIN_TEMP_PASSWORD_MAX_USES : 1;
    if (expired) {
      return refuse(
        'TEMPORARY_PASSWORD_EXPIRED',
        new AppError(
          401,
          ERROR_CODES.TEMPORARY_PASSWORD_EXPIRED,
          'Ce mot de passe temporaire a expiré. Contactez l’administrateur pour en obtenir un nouveau.',
        ),
      );
    }
    // Incrément atomique : les connexions simultanées ne peuvent pas dépasser la limite.
    const consumed = await k('users')
      .where({ id: user.id, password_hash: user.password_hash, must_change_password: true })
      .where('temp_password_use_count', '<', maxUses)
      .update({
        temp_password_use_count: k.raw('temp_password_use_count + 1'),
        temp_password_used_at: k.fn.now(),
      })
      .returning('id');
    if (!consumed.length) {
      return refuse(
        'TEMPORARY_PASSWORD_USE_LIMIT_REACHED',
        new AppError(
          401,
          ERROR_CODES.TEMPORARY_PASSWORD_EXPIRED,
          'Ce mot de passe temporaire a expiré ou a atteint sa limite de connexions. Contactez l’administrateur pour en obtenir un nouveau.',
        ),
      );
    }
  }

  await regenerateSession(req);
  req.session.userId = user.id;
  req.session.csrfToken = randomToken();
  req.session.mfaVerified = false;
  req.session.mfaFailures = 0;
  req.session.stage = nextStage(user, false);
  await saveSession(req);
  await k('user_sessions')
    .where({ sid: req.sessionID })
    .update({ ip: req.ctx.ip, user_agent: req.ctx.userAgent });

  await writeAudit(k, req.ctx, {
    actor: { type: 'USER', userId: user.id, label: user.username },
    action: req.session.stage === 'MFA_REQUIRED' ? 'LOGIN_PASSWORD_VERIFIED' : 'LOGIN_SUCCEEDED',
    resourceType: 'session',
    result: 'SUCCESS',
    details: { stage: req.session.stage },
  });
  ok(res, await sessionPayload(req));
});

async function registerMfaFailure(req: Request, action: string): Promise<never> {
  const k = db();
  req.session.mfaFailures = (req.session.mfaFailures ?? 0) + 1;
  await writeAudit(k, req.ctx, {
    actor: { type: 'USER', userId: req.user!.id, label: req.user!.username },
    action,
    resourceType: 'mfa',
    resourceId: req.user!.id,
    result: 'REFUSED',
    details: { failures: req.session.mfaFailures },
  });
  if (req.session.mfaFailures >= MAX_MFA_FAILURES) {
    await destroySession(req);
    throw new AppError(
      429,
      ERROR_CODES.MFA_TOO_MANY_ATTEMPTS,
      'Trop de codes invalides. Reconnectez-vous.',
    );
  }
  await saveSession(req);
  throw new AppError(401, ERROR_CODES.MFA_INVALID_CODE, 'Code invalide ou déjà utilisé.', [
    { field: 'code', message: 'Code invalide ou déjà utilisé.' },
  ]);
}

authRouter.post('/mfa/verify', requireAuth('MFA_REQUIRED'), async (req, res) => {
  const input = parse(mfaVerifySchema, req.body);
  const userId = req.user!.id;
  const outcome = await db().transaction(async (trx) => {
    const user = await trx('users').where({ id: userId }).forUpdate().first();
    if ('code' in input) {
      return (await consumeTotp(trx, user, input.code)) ? { user, method: 'TOTP' } : null;
    }
    if (await consumeRecoveryCode(trx, userId, input.recoveryCode)) {
      return { user, method: 'RECOVERY_CODE' };
    }
    return null;
  });
  if (!outcome) return registerMfaFailure(req, 'MFA_VERIFICATION_FAILED');

  req.session.mfaVerified = true;
  req.session.mfaFailures = 0;
  req.session.csrfToken = randomToken();
  req.session.stage = nextStage(outcome.user, true);
  await saveSession(req);
  await writeAudit(db(), req.ctx, {
    actor: { type: 'USER', userId, label: req.user!.username },
    action: outcome.method === 'TOTP' ? 'MFA_VERIFIED' : 'MFA_RECOVERY_CODE_USED',
    resourceType: 'mfa',
    resourceId: userId,
    result: 'SUCCESS',
  });
  ok(res, await sessionPayload(req));
});

authRouter.post(
  '/password/change',
  requireAuth('PASSWORD_CHANGE_REQUIRED', 'FULL'),
  async (req, res) => {
    const input = parse(changePasswordSchema, req.body);
    const userId = req.user!.id;
    req.auditTarget = { action: 'PASSWORD_CHANGE', resourceType: 'user', resourceId: userId };
    const k = db();
    const current = await k('users').where({ id: userId }).first();
    if (!(await verifyPassword(current.password_hash, input.currentPassword))) {
      await writeAudit(k, req.ctx, {
        actor: { type: 'USER', userId, label: req.user!.username },
        action: 'PASSWORD_CHANGE',
        resourceType: 'user',
        resourceId: userId,
        result: 'REFUSED',
        details: { reason: 'BAD_CURRENT_PASSWORD' },
      });
      throw errors.validation([
        { field: 'currentPassword', message: 'Mot de passe actuel incorrect.' },
      ]);
    }
    assertPasswordPolicy(input.newPassword);
    if (await verifyPassword(current.password_hash, input.newPassword)) {
      throw new AppError(
        400,
        ERROR_CODES.PASSWORD_REUSED,
        'Le nouveau mot de passe doit être différent de l’actuel.',
        [{ field: 'newPassword', message: 'Identique au mot de passe actuel.' }],
      );
    }
    const hash = await hashPassword(input.newPassword);
    const updated = await k.transaction(async (trx) => {
      const [row] = await trx('users')
        .where({ id: userId })
        .update({
          password_hash: hash,
          must_change_password: false,
          temp_password_expires_at: null,
          temp_password_used_at: null,
          temp_password_use_count: 0,
        })
        .returning(['role', 'mfa_enabled', 'must_change_password']);
      const revoked = await endUserSessions(trx, userId, 'PASSWORD_CHANGED', req.sessionID);
      await writeAudit(trx, req.ctx, {
        actor: { type: 'USER', userId, label: req.user!.username },
        action: current.must_change_password ? 'TEMPORARY_PASSWORD_REPLACED' : 'PASSWORD_CHANGED',
        resourceType: 'user',
        resourceId: userId,
        result: 'SUCCESS',
        details: { otherSessionsRevoked: revoked },
      });
      return row;
    });
    req.session.csrfToken = randomToken();
    req.session.stage = nextStage(updated, req.session.mfaVerified ?? false);
    await saveSession(req);
    ok(res, await sessionPayload(req));
  },
);

authRouter.post('/mfa/setup/start', requireAuth('MFA_SETUP_REQUIRED', 'FULL'), async (req, res) => {
  const userId = req.user!.id;
  const result = await db().transaction(async (trx) => {
    const user = await trx('users').where({ id: userId }).forUpdate().first();
    if (user.mfa_enabled) {
      throw errors.conflict(
        ERROR_CODES.MFA_ALREADY_ENABLED,
        'Le MFA est déjà activé pour ce compte.',
      );
    }
    const setup = await startSetup(trx, userId, user.username);
    await writeAudit(trx, req.ctx, {
      actor: { type: 'USER', userId, label: user.username },
      action: 'MFA_SETUP_STARTED',
      resourceType: 'mfa',
      resourceId: userId,
      result: 'SUCCESS',
    });
    return setup;
  });
  // Le secret n'est présenté qu'à son titulaire, pendant la configuration.
  ok(res, result);
});

authRouter.post(
  '/mfa/setup/confirm',
  requireAuth('MFA_SETUP_REQUIRED', 'FULL'),
  async (req, res) => {
    const { code } = parse(z.object({ code: totpCodeSchema }), req.body);
    const userId = req.user!.id;
    const result = await db().transaction(async (trx) => {
      const user = await trx('users').where({ id: userId }).forUpdate().first();
      if (user.mfa_enabled) {
        throw errors.conflict(
          ERROR_CODES.MFA_ALREADY_ENABLED,
          'Le MFA est déjà activé pour ce compte.',
        );
      }
      if (!user.mfa_pending_secret_enc) {
        throw errors.conflict(
          ERROR_CODES.CONFLICT,
          'Aucune configuration MFA en cours. Recommencez la configuration.',
        );
      }
      const valid = await consumeTotp(
        trx,
        { ...user, mfa_last_used_step: null },
        code,
        user.mfa_pending_secret_enc,
      );
      if (!valid) return null;
      const [updated] = await trx('users')
        .where({ id: userId })
        .update({
          mfa_enabled: true,
          mfa_secret_enc: user.mfa_pending_secret_enc,
          mfa_pending_secret_enc: null,
        })
        .returning(['role', 'mfa_enabled', 'must_change_password']);
      const codes = await regenerateRecoveryCodes(trx, userId);
      await writeAudit(trx, req.ctx, {
        actor: { type: 'USER', userId, label: user.username },
        action: 'MFA_ENABLED',
        resourceType: 'mfa',
        resourceId: userId,
        result: 'SUCCESS',
        details: { recoveryCodesGenerated: codes.length },
      });
      return { updated, codes };
    });
    if (!result) return registerMfaFailure(req, 'MFA_SETUP_CONFIRMATION_FAILED');
    req.session.mfaVerified = true;
    req.session.mfaFailures = 0;
    req.session.stage = nextStage(result.updated, true);
    await saveSession(req);
    // Codes affichés une seule fois : seules leurs empreintes sont stockées.
    ok(res, { recoveryCodes: result.codes, session: await sessionPayload(req) });
  },
);

authRouter.post('/mfa/recovery-codes/regenerate', requireAuth(), async (req, res) => {
  const { code } = parse(z.object({ code: totpCodeSchema }), req.body);
  const userId = req.user!.id;
  const codes = await db().transaction(async (trx) => {
    const user = await trx('users').where({ id: userId }).forUpdate().first();
    if (!user.mfa_enabled)
      throw errors.conflict(ERROR_CODES.MFA_NOT_ENABLED, 'Le MFA n’est pas activé.');
    if (!(await consumeTotp(trx, user, code))) return null;
    const generated = await regenerateRecoveryCodes(trx, userId);
    await writeAudit(trx, req.ctx, {
      actor: { type: 'USER', userId, label: user.username },
      action: 'MFA_RECOVERY_CODES_REGENERATED',
      resourceType: 'mfa',
      resourceId: userId,
      result: 'SUCCESS',
    });
    return generated;
  });
  if (!codes) return registerMfaFailure(req, 'MFA_RECOVERY_REGENERATION_FAILED');
  ok(res, { recoveryCodes: codes });
});

authRouter.post('/logout', async (req, res) => {
  if (req.user) {
    await writeAudit(db(), req.ctx, {
      actor: { type: 'USER', userId: req.user.id, label: req.user.username },
      action: 'LOGOUT',
      resourceType: 'session',
      result: 'SUCCESS',
    });
  }
  await destroySession(req);
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions();
  void _maxAge;
  res.clearCookie(SESSION_COOKIE, clearOptions);
  ok(res, { authenticated: false });
});
