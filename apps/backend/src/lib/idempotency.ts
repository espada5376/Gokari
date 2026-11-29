import type { Request } from 'express';
import { ERROR_CODES } from '@gokari/shared';
import type { Knex } from 'knex';
import { sha256Hex } from './crypto';
import { AppError, errors } from './errors';

const KEY_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

export function idempotencyKey(req: Request): string {
  const key = req.get('Idempotency-Key');
  if (!key) {
    throw new AppError(
      400,
      ERROR_CODES.IDEMPOTENCY_KEY_REQUIRED,
      'L’en-tête Idempotency-Key est obligatoire.',
    );
  }
  if (!KEY_PATTERN.test(key)) {
    throw errors.validation([{ field: 'Idempotency-Key', message: 'Clé d’idempotence invalide.' }]);
  }
  return key;
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
}

export function requestHash(payload: unknown): string {
  return sha256Hex(stableStringify(payload));
}

export type ClaimResult = { replay: false } | { replay: true; status: number; body: unknown };

/**
 * Réserve la clé dans la transaction métier (MISS-002, 7.12).
 * - Requête concurrente avec la même clé : PostgreSQL la fait attendre la fin de la première.
 * - Même clé et mêmes données : le résultat initial est retourné, sans nouvelle mutation.
 * - Même clé et données différentes : refus.
 * - Transaction échouée : la réservation est annulée, une nouvelle tentative reste possible.
 */
export async function claimIdempotencyKey(
  trx: Knex.Transaction,
  userId: string,
  operation: string,
  key: string,
  hash: string,
): Promise<ClaimResult> {
  const inserted = await trx('idempotency_keys')
    .insert({ user_id: userId, operation, idem_key: key, request_hash: hash })
    .onConflict(['user_id', 'operation', 'idem_key'])
    .ignore()
    .returning('idem_key');
  if (inserted.length > 0) return { replay: false };

  const existing = await trx('idempotency_keys')
    .where({ user_id: userId, operation, idem_key: key })
    .first();
  if (!existing || existing.request_hash !== hash) {
    throw errors.unprocessable(
      ERROR_CODES.IDEMPOTENCY_KEY_REUSED,
      'Cette clé d’idempotence a déjà été utilisée pour une autre opération.',
    );
  }
  return { replay: true, status: existing.response_status, body: existing.response_body };
}

export async function completeIdempotencyKey(
  trx: Knex.Transaction,
  userId: string,
  operation: string,
  key: string,
  status: number,
  body: unknown,
): Promise<void> {
  await trx('idempotency_keys')
    .where({ user_id: userId, operation, idem_key: key })
    .update({
      response_status: status,
      response_body: JSON.stringify(body),
      completed_at: trx.fn.now(),
    });
}
