import type { Knex } from 'knex';
import QRCode from 'qrcode';
import { RECOVERY_CODES_COUNT } from '@gokari/shared';
import { env } from '../../config/env';
import {
  decryptSecret,
  encryptSecret,
  generateRecoveryCode,
  normalizeRecoveryCode,
  sha256Hex,
} from '../../lib/crypto';
import { generateTotpSecret, otpauthUri, verifyTotp } from '../../lib/totp';

export async function startSetup(trx: Knex.Transaction, userId: string, username: string) {
  const secret = generateTotpSecret();
  await trx('users')
    .where({ id: userId })
    .update({ mfa_pending_secret_enc: encryptSecret(secret, env().MFA_ENCRYPTION_KEY) });
  const uri = otpauthUri(secret, username, 'GOKARI');
  return {
    secret,
    otpauthUri: uri,
    qrCodeDataUrl: await QRCode.toDataURL(uri, { margin: 1, width: 220 }),
  };
}

/**
 * Vérifie un code TOTP pour un utilisateur verrouillé (FOR UPDATE) et
 * enregistre le pas de temps utilisé pour interdire tout rejeu (3.5.2).
 */
export async function consumeTotp(
  trx: Knex.Transaction,
  user: { id: string; mfa_secret_enc: string | null; mfa_last_used_step: string | null },
  code: string,
  secretOverride?: string,
): Promise<boolean> {
  const encrypted = secretOverride ?? user.mfa_secret_enc;
  if (!encrypted) return false;
  const secret = decryptSecret(encrypted, env().MFA_ENCRYPTION_KEY);
  const last = user.mfa_last_used_step ? BigInt(user.mfa_last_used_step) : null;
  const step = verifyTotp(secret, code, Date.now(), last);
  if (step === null) return false;
  await trx('users').where({ id: user.id }).update({ mfa_last_used_step: step.toString() });
  return true;
}

export async function consumeRecoveryCode(
  trx: Knex.Transaction,
  userId: string,
  code: string,
): Promise<boolean> {
  const hash = sha256Hex(normalizeRecoveryCode(code));
  const row = await trx('mfa_recovery_codes')
    .where({ user_id: userId, code_hash: hash })
    .whereNull('used_at')
    .whereNull('invalidated_at')
    .forUpdate()
    .first();
  if (!row) return false;
  await trx('mfa_recovery_codes').where({ id: row.id }).update({ used_at: trx.fn.now() });
  return true;
}

/** Génère une nouvelle série de codes et invalide immédiatement les anciens (3.5.3). */
export async function regenerateRecoveryCodes(
  trx: Knex.Transaction,
  userId: string,
): Promise<string[]> {
  await trx('mfa_recovery_codes')
    .where({ user_id: userId })
    .whereNull('used_at')
    .whereNull('invalidated_at')
    .update({ invalidated_at: trx.fn.now() });
  const codes = Array.from({ length: RECOVERY_CODES_COUNT }, generateRecoveryCode);
  await trx('mfa_recovery_codes').insert(
    codes.map((code) => ({ user_id: userId, code_hash: sha256Hex(normalizeRecoveryCode(code)) })),
  );
  return codes;
}
