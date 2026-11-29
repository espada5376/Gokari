import type { Request } from 'express';
import { db, type Db } from '../db/knex';
import type { Actor, RequestContext } from '../types';
import { redact, logger } from './logger';

export type AuditResult = 'SUCCESS' | 'REFUSED' | 'FAILURE';

export interface AuditEntry {
  actor: Actor;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  result: AuditResult;
  details?: Record<string, unknown>;
}

export function actorOf(req: Request): Actor {
  if (req.user) return { type: 'USER', userId: req.user.id, label: req.user.username };
  return { type: 'ANONYMOUS' };
}

/**
 * Enregistre un événement d'audit.
 * - Opération réussie : passer la transaction métier (atomicité 13.6) ;
 *   un échec d'écriture annule alors toute l'opération.
 * - Refus : appelé hors transaction métier (13.5), avec la connexion principale.
 */
export async function writeAudit(
  conn: Db,
  ctx: RequestContext | null,
  entry: AuditEntry,
): Promise<void> {
  await conn('audit_events').insert({
    actor_type: entry.actor.type,
    actor_user_id: entry.actor.type === 'USER' ? entry.actor.userId : null,
    actor_label: entry.actor.label ?? null,
    action: entry.action,
    resource_type: entry.resourceType,
    resource_id: entry.resourceId ?? null,
    result: entry.result,
    correlation_id: ctx?.correlationId ?? null,
    ip: ctx?.ip ?? null,
    // Jamais de secret dans l'audit : expurgation défensive.
    details: JSON.stringify(redact(entry.details ?? {})),
  });
}

/** Audit d'un refus : ne doit jamais faire échouer la réponse d'erreur. */
export async function auditRefusal(
  req: Request,
  entry: Omit<AuditEntry, 'actor' | 'result'>,
): Promise<void> {
  try {
    await writeAudit(db(), req.ctx, { ...entry, actor: actorOf(req), result: 'REFUSED' });
  } catch (err) {
    logger.error('audit_refusal_write_failed', {
      correlationId: req.ctx?.correlationId,
      action: entry.action,
      error: (err as Error).message,
    });
  }
}

/** Calcule les champs modifiés entre deux états, pour l'audit avant/après. */
export function diff(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
): { before: Record<string, unknown>; after: Record<string, unknown> } {
  const b: Record<string, unknown> = {};
  const a: Record<string, unknown> = {};
  for (const key of Object.keys(after)) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      b[key] = before[key] ?? null;
      a[key] = after[key] ?? null;
    }
  }
  return { before: b, after: a };
}
