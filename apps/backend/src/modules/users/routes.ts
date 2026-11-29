import { Router, type Request } from 'express';
import {
  ERROR_CODES,
  RESERVED_USERNAMES,
  TEMP_PASSWORD_TTL_MS,
  createManagerSchema,
  emailSchema,
  fullNameSchema,
  phoneSchema,
  updateProfileSchema,
  uuidSchema,
} from '@gokari/shared';
import { z } from 'zod';
import { db } from '../../db/knex';
import { diff, writeAudit } from '../../lib/audit';
import { generateTemporaryPassword } from '../../lib/crypto';
import { AppError, errors } from '../../lib/errors';
import { ok, parse } from '../../lib/http';
import { saveLocalTemporaryCredential } from '../../lib/local-temporary-credentials';
import { hashPassword, verifyPassword } from '../../lib/passwords';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { endUserSessions } from '../../session/pg-store';
import { consumeTotp } from '../auth/mfa';
import { serializeUser, USER_COLUMNS, type UserRow } from './serialize';

export const usersRouter = Router();
export const meRouter = Router();

const actor = (req: Request) => ({
  type: 'USER' as const,
  userId: req.user!.id,
  label: req.user!.username,
});

async function issueTemporaryPassword() {
  const temporaryPassword = generateTemporaryPassword();
  return {
    temporaryPassword,
    hash: await hashPassword(temporaryPassword),
    expiresAt: new Date(Date.now() + TEMP_PASSWORD_TTL_MS),
  };
}

// ------------------------------------------------------------------ ADMIN

usersRouter.use(requireAuth(), requireAdmin);

usersRouter.get('/', async (_req, res) => {
  const rows = await db()('users')
    .select(USER_COLUMNS)
    .orderBy([{ column: 'role' }, { column: 'username_normalized' }]);
  ok(res, (rows as UserRow[]).map(serializeUser));
});

usersRouter.get('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  const row = await db()('users').select(USER_COLUMNS).where({ id }).first();
  if (!row) throw errors.notFound('Compte introuvable.');
  ok(res, serializeUser(row));
});

usersRouter.post('/', async (req, res) => {
  req.auditTarget = { action: 'USER_CREATE', resourceType: 'user' };
  const input = parse(createManagerSchema, req.body);
  const normalized = input.username.toLowerCase();
  if ((RESERVED_USERNAMES as readonly string[]).includes(normalized)) {
    throw new AppError(400, ERROR_CODES.USERNAME_RESERVED, 'Ce username est réservé.', [
      { field: 'username', message: 'Username réservé.' },
    ]);
  }
  const temp = await issueTemporaryPassword();
  const created = await db().transaction(async (trx) => {
    const [row] = await trx('users')
      .insert({
        username: input.username,
        username_normalized: normalized,
        full_name: input.fullName,
        email: input.email,
        phone: input.phone,
        role: 'GESTIONNAIRE',
        status: 'ACTIVE',
        password_hash: temp.hash,
        must_change_password: true,
        temp_password_expires_at: temp.expiresAt,
        created_by: req.user!.id,
      })
      .returning(USER_COLUMNS);
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'USER_CREATED',
      resourceType: 'user',
      resourceId: row.id,
      result: 'SUCCESS',
      details: { username: row.username, role: 'GESTIONNAIRE' },
    });
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'TEMPORARY_PASSWORD_ISSUED',
      resourceType: 'user',
      resourceId: row.id,
      result: 'SUCCESS',
    });
    return row as UserRow;
  });
  const credentialSaved = await saveLocalTemporaryCredential({
    username: created.username,
    temporaryPassword: temp.temporaryPassword,
    expiresAt: temp.expiresAt,
    purpose: 'manager-created',
  });
  // Le mot de passe temporaire est haché en base; en local seulement, une copie est conservée
  // dans le fichier privé ignoré par Git afin de pouvoir la consulter ultérieurement.
  ok(
    res,
    {
      user: serializeUser(created),
      temporaryPassword: temp.temporaryPassword,
      expiresAt: temp.expiresAt.toISOString(),
      temporaryPasswordSavedLocally: credentialSaved,
    },
    201,
  );
});

const adminProfileSchema = z
  .object({ fullName: fullNameSchema.optional(), email: emailSchema, phone: phoneSchema })
  .strict();

usersRouter.patch('/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'USER_PROFILE_UPDATE', resourceType: 'user', resourceId: id };
  const raw = parse(adminProfileSchema, req.body);
  const result = await db().transaction(async (trx) => {
    const before = await trx('users').where({ id }).forUpdate().first();
    if (!before) throw errors.notFound('Compte introuvable.');
    if (before.role !== 'GESTIONNAIRE') {
      throw errors.forbidden('L’ADMIN modifie son propre profil depuis « Mon profil ».');
    }
    const patch: Record<string, unknown> = {};
    if (raw.fullName !== undefined) patch.full_name = raw.fullName;
    if ('email' in req.body) patch.email = raw.email;
    if ('phone' in req.body) patch.phone = raw.phone;
    if (Object.keys(patch).length === 0) return before as UserRow;
    const [after] = await trx('users').where({ id }).update(patch).returning(USER_COLUMNS);
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'USER_PROFILE_UPDATED',
      resourceType: 'user',
      resourceId: id,
      result: 'SUCCESS',
      details: diff(
        { full_name: before.full_name, email: before.email, phone: before.phone },
        { full_name: after.full_name, email: after.email, phone: after.phone },
      ),
    });
    return after as UserRow;
  });
  ok(res, serializeUser(result));
});

async function setStatus(req: Request, id: string, status: 'ACTIVE' | 'DISABLED') {
  return db().transaction(async (trx) => {
    const user = await trx('users').where({ id }).forUpdate().first();
    if (!user) throw errors.notFound('Compte introuvable.');
    if (user.role === 'ADMIN') {
      throw errors.conflict(
        ERROR_CODES.ACCOUNT_PROTECTED,
        'L’unique compte ADMIN ne peut pas être désactivé.',
      );
    }
    if (user.status === status) return { row: user as UserRow, revoked: 0 };
    const [row] = await trx('users').where({ id }).update({ status }).returning(USER_COLUMNS);
    const revoked = status === 'DISABLED' ? await endUserSessions(trx, id, 'ACCOUNT_DISABLED') : 0;
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: status === 'DISABLED' ? 'USER_DISABLED' : 'USER_REACTIVATED',
      resourceType: 'user',
      resourceId: id,
      result: 'SUCCESS',
      details: { username: user.username, sessionsRevoked: revoked },
    });
    return { row: row as UserRow, revoked };
  });
}

usersRouter.post('/:id/disable', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'USER_DISABLE', resourceType: 'user', resourceId: id };
  const { row, revoked } = await setStatus(req, id, 'DISABLED');
  ok(res, { user: serializeUser(row), sessionsRevoked: revoked });
});

usersRouter.post('/:id/enable', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'USER_REACTIVATE', resourceType: 'user', resourceId: id };
  const { row } = await setStatus(req, id, 'ACTIVE');
  ok(res, { user: serializeUser(row) });
});

/** Réinitialisation (3.4.3) : nouveau mot de passe temporaire, ancien invalidé, sessions révoquées. */
usersRouter.post('/:id/reset-password', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'USER_PASSWORD_RESET', resourceType: 'user', resourceId: id };
  const temp = await issueTemporaryPassword();
  const result = await db().transaction(async (trx) => {
    const user = await trx('users').where({ id }).forUpdate().first();
    if (!user) throw errors.notFound('Compte introuvable.');
    if (user.role === 'ADMIN') {
      throw errors.conflict(
        ERROR_CODES.ACCOUNT_PROTECTED,
        'Le mot de passe ADMIN se change depuis « Mon profil » ou par la procédure technique sécurisée.',
      );
    }
    const [row] = await trx('users')
      .where({ id })
      .update({
        password_hash: temp.hash,
        must_change_password: true,
        temp_password_expires_at: temp.expiresAt,
        temp_password_used_at: null,
        temp_password_use_count: 0,
      })
      .returning(USER_COLUMNS);
    const revoked = await endUserSessions(trx, id, 'PASSWORD_RESET');
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'USER_PASSWORD_RESET',
      resourceType: 'user',
      resourceId: id,
      result: 'SUCCESS',
      details: { username: user.username, sessionsRevoked: revoked },
    });
    return row as UserRow;
  });
  const credentialSaved = await saveLocalTemporaryCredential({
    username: result.username,
    temporaryPassword: temp.temporaryPassword,
    expiresAt: temp.expiresAt,
    purpose: 'password-reset',
  });
  ok(res, {
    user: serializeUser(result),
    temporaryPassword: temp.temporaryPassword,
    expiresAt: temp.expiresAt.toISOString(),
    temporaryPasswordSavedLocally: credentialSaved,
  });
});

// ------------------------------------------------------------------ PROFIL

meRouter.use(requireAuth());

meRouter.get('/profile', async (req, res) => {
  const row = await db()('users').select(USER_COLUMNS).where({ id: req.user!.id }).first();
  ok(res, serializeUser(row));
});

/**
 * Modification du profil (3.7.2) : le nom est libre ; l'e-mail et le téléphone
 * exigent le mot de passe courant, et un code TOTP pour l'ADMIN.
 */
meRouter.patch('/profile', async (req, res) => {
  const userId = req.user!.id;
  req.auditTarget = { action: 'PROFILE_UPDATE', resourceType: 'user', resourceId: userId };
  const input = parse(updateProfileSchema, req.body);
  const touchesContact = 'email' in req.body || 'phone' in req.body;

  const result = await db().transaction(async (trx) => {
    const before = await trx('users').where({ id: userId }).forUpdate().first();
    const patch: Record<string, unknown> = {};
    if (input.fullName !== undefined) patch.full_name = input.fullName;
    if ('email' in req.body) patch.email = input.email;
    if ('phone' in req.body) patch.phone = input.phone;

    const contactChanged =
      touchesContact &&
      ((patch.email !== undefined && patch.email !== before.email) ||
        (patch.phone !== undefined && patch.phone !== before.phone));
    if (contactChanged) {
      if (
        !input.currentPassword ||
        !(await verifyPassword(before.password_hash, input.currentPassword))
      ) {
        throw errors.validation([
          { field: 'currentPassword', message: 'Mot de passe actuel requis et correct.' },
        ]);
      }
      if (before.role === 'ADMIN') {
        if (!input.totpCode || !(await consumeTotp(trx, before, input.totpCode))) {
          throw errors.validation([{ field: 'totpCode', message: 'Code TOTP requis et valide.' }]);
        }
      }
    }
    if (Object.keys(patch).length === 0) return before as UserRow;
    const [after] = await trx('users').where({ id: userId }).update(patch).returning(USER_COLUMNS);
    await writeAudit(trx, req.ctx, {
      actor: actor(req),
      action: 'PROFILE_UPDATED',
      resourceType: 'user',
      resourceId: userId,
      result: 'SUCCESS',
      details: diff(
        { full_name: before.full_name, email: before.email, phone: before.phone },
        { full_name: after.full_name, email: after.email, phone: after.phone },
      ),
    });
    return after as UserRow;
  });
  ok(res, serializeUser(result));
});
