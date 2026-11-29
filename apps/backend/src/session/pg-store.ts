import session from 'express-session';
import type { Knex } from 'knex';
import { SESSION_ABSOLUTE_TIMEOUT_MS, SESSION_IDLE_TIMEOUT_MS } from '@gokari/shared';
import { logger } from '../lib/logger';

type Callback<T = void> = (err?: unknown, value?: T) => void;

/**
 * Stockage PostgreSQL des sessions express-session (3.6).
 * - expiration absolue de 12 h, indépendante de l'activité ;
 * - expiration après 30 min d'inactivité ;
 * - révocation immédiate (ended_at renseigné) ;
 * - métadonnées conservées après la fin de session (purge à 90 jours).
 */
export class PgSessionStore extends session.Store {
  constructor(private readonly knex: Knex) {
    super();
  }

  override get(sid: string, cb: Callback<session.SessionData | null>): void {
    this.loadSession(sid).then(
      (data) => cb(null, data),
      (err) => cb(err),
    );
  }

  private async loadSession(sid: string): Promise<session.SessionData | null> {
    const row = await this.knex('user_sessions').where({ sid }).whereNull('ended_at').first();
    if (!row) return null;
    const now = Date.now();
    const idleExpired = now - new Date(row.last_activity_at).getTime() > SESSION_IDLE_TIMEOUT_MS;
    const absoluteExpired = now >= new Date(row.absolute_expires_at).getTime();
    if (idleExpired || absoluteExpired) {
      await this.knex('user_sessions')
        .where({ sid })
        .whereNull('ended_at')
        .update({ ended_at: this.knex.fn.now(), end_reason: 'EXPIRED' });
      return null;
    }
    return row.data as session.SessionData;
  }

  override set(sid: string, data: session.SessionData, cb?: Callback): void {
    const userId = (data as { userId?: string }).userId ?? null;
    const absolute = new Date(Date.now() + SESSION_ABSOLUTE_TIMEOUT_MS);
    this.knex
      .raw(
        `INSERT INTO user_sessions (sid, user_id, data, absolute_expires_at)
         VALUES (?, ?, ?::jsonb, ?)
         ON CONFLICT (sid) DO UPDATE
           SET data = EXCLUDED.data, user_id = EXCLUDED.user_id, last_activity_at = now()
         WHERE user_sessions.ended_at IS NULL`,
        [sid, userId, JSON.stringify(data), absolute],
      )
      .then(
        () => cb?.(),
        (err) => cb?.(err),
      );
  }

  override touch(sid: string, _data: session.SessionData, cb?: Callback): void {
    this.knex('user_sessions')
      .where({ sid })
      .whereNull('ended_at')
      .update({ last_activity_at: this.knex.fn.now() })
      .then(
        () => cb?.(),
        (err) => cb?.(err),
      );
  }

  override destroy(sid: string, cb?: Callback): void {
    this.knex('user_sessions')
      .where({ sid })
      .whereNull('ended_at')
      .update({ ended_at: this.knex.fn.now(), end_reason: 'LOGOUT' })
      .then(
        () => cb?.(),
        (err) => {
          logger.error('session_destroy_failed', { error: (err as Error).message });
          cb?.(err);
        },
      );
  }
}

export type SessionEndReason =
  'REVOKED' | 'PASSWORD_RESET' | 'PASSWORD_CHANGED' | 'ACCOUNT_DISABLED' | 'EXPIRED';

/** Révoque les sessions actives d'un utilisateur (désactivation, réinitialisation…). */
export async function endUserSessions(
  conn: Knex | Knex.Transaction,
  userId: string,
  reason: SessionEndReason,
  exceptSid?: string,
): Promise<number> {
  const query = conn('user_sessions').where({ user_id: userId }).whereNull('ended_at');
  if (exceptSid) query.whereNot({ sid: exceptSid });
  return query.update({ ended_at: conn.fn.now(), end_reason: reason });
}

/** Purge : fin des sessions expirées et suppression des métadonnées de plus de 90 jours (3.6.3, 17.8). */
export async function purgeSessions(
  conn: Knex,
): Promise<{ expired: number; deleted: number; failures: number }> {
  const expired = await conn('user_sessions')
    .whereNull('ended_at')
    .where((q) =>
      q
        .where('absolute_expires_at', '<=', conn.fn.now())
        .orWhere('last_activity_at', '<', conn.raw(`now() - interval '30 minutes'`)),
    )
    .update({ ended_at: conn.fn.now(), end_reason: 'EXPIRED' });
  const deleted = await conn('user_sessions')
    .whereNotNull('ended_at')
    .where('ended_at', '<', conn.raw(`now() - interval '90 days'`))
    .delete();
  const failures = await conn('auth_failures')
    .where('occurred_at', '<', conn.raw(`now() - interval '1 day'`))
    .delete();
  return { expired, deleted, failures };
}
