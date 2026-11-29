import { Router, type Request } from 'express';
import { ERROR_CODES, uuidSchema } from '@gokari/shared';
import { db } from '../../db/knex';
import { writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { iso, ok, parse } from '../../lib/http';
import { requireAdmin, requireAuth } from '../../middleware/auth';

export const sessionsRouter = Router();

function serialize(row: Record<string, unknown>, currentSid: string) {
  return {
    id: row.public_id,
    userId: row.user_id,
    username: row.username ?? undefined,
    fullName: row.full_name ?? undefined,
    createdAt: iso(row.created_at as Date),
    lastActivityAt: iso(row.last_activity_at as Date),
    absoluteExpiresAt: iso(row.absolute_expires_at as Date),
    ip: row.ip,
    userAgent: row.user_agent,
    current: row.sid === currentSid,
  };
}

const activeSessions = () =>
  db()('user_sessions as s')
    .join('users as u', 'u.id', 's.user_id')
    .whereNull('s.ended_at')
    .where('s.absolute_expires_at', '>', db().fn.now())
    .where('s.last_activity_at', '>', db().raw(`now() - interval '30 minutes'`))
    .select('s.*', 'u.username', 'u.full_name', 'u.role')
    .orderBy('s.last_activity_at', 'desc');

async function revoke(
  req: Request,
  publicId: string,
  filter: (row: { user_id: string; role: string; sid: string }) => void,
) {
  const row = await db()('user_sessions as s')
    .join('users as u', 'u.id', 's.user_id')
    .where('s.public_id', publicId)
    .whereNull('s.ended_at')
    .select('s.sid', 's.user_id', 'u.role', 'u.username')
    .first();
  if (!row) throw errors.notFound('Session introuvable ou déjà terminée.');
  filter(row);
  await db().transaction(async (trx) => {
    await trx('user_sessions')
      .where({ sid: row.sid })
      .whereNull('ended_at')
      .update({ ended_at: trx.fn.now(), end_reason: 'REVOKED' });
    await writeAudit(trx, req.ctx, {
      actor: { type: 'USER', userId: req.user!.id, label: req.user!.username },
      action: 'SESSION_REVOKED',
      resourceType: 'session',
      resourceId: publicId,
      result: 'SUCCESS',
      details: { sessionOwner: row.username },
    });
  });
}

sessionsRouter.use(requireAuth());

/** Sessions de l'utilisateur connecté (3.6.3). */
sessionsRouter.get('/me', async (req, res) => {
  const rows = await activeSessions().where('s.user_id', req.user!.id);
  ok(
    res,
    rows.map((r) => serialize(r, req.sessionID)),
  );
});

sessionsRouter.delete('/me/:id', async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'SESSION_REVOKE', resourceType: 'session', resourceId: id };
  await revoke(req, id, (row) => {
    if (row.user_id !== req.user!.id)
      throw errors.notFound('Session introuvable ou déjà terminée.');
    if (row.sid === req.sessionID) {
      throw errors.conflict(
        ERROR_CODES.SESSION_PROTECTED,
        'Utilisez « Se déconnecter » pour terminer la session actuelle.',
      );
    }
  });
  ok(res, { revoked: true });
});

/** Sessions actives des GESTIONNAIRES, consultables et révocables par l'ADMIN. */
sessionsRouter.get('/', requireAdmin, async (_req, res) => {
  const rows = await activeSessions().where('u.role', 'GESTIONNAIRE');
  ok(
    res,
    rows.map((r) => serialize(r, '')),
  );
});

sessionsRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = parse(uuidSchema, req.params.id);
  req.auditTarget = { action: 'SESSION_REVOKE', resourceType: 'session', resourceId: id };
  await revoke(req, id, (row) => {
    if (row.role !== 'GESTIONNAIRE') {
      throw errors.forbidden('Seules les sessions des GESTIONNAIRES peuvent être révoquées ici.');
    }
  });
  ok(res, { revoked: true });
});
