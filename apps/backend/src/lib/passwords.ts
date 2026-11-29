import argon2 from 'argon2';
import { ERROR_CODES, passwordSchema } from '@gokari/shared';
import { env } from '../config/env';
import { AppError } from './errors';
import { isCommonPassword } from './common-passwords';

function options() {
  const e = env();
  return {
    type: argon2.argon2id,
    memoryCost: e.ARGON2_MEMORY_KIB,
    timeCost: e.ARGON2_TIME_COST,
    parallelism: 1,
  } as const;
}

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, options());
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

let dummyHash: Promise<string> | undefined;

/** Vérification factice pour un username inconnu : temps de réponse homogène. */
export async function dummyVerify(password: string): Promise<void> {
  const pending = (dummyHash ??= argon2.hash('gokari-dummy-password-for-timing', options()));
  await verifyPassword(await pending, password);
}

/** Politique 3.4.1, validée côté backend. */
export function assertPasswordPolicy(password: string): void {
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) {
    throw new AppError(400, ERROR_CODES.PASSWORD_TOO_WEAK, parsed.error.issues[0]!.message, [
      { field: 'newPassword', message: parsed.error.issues[0]!.message },
    ]);
  }
  if (isCommonPassword(password)) {
    throw new AppError(
      400,
      ERROR_CODES.PASSWORD_TOO_WEAK,
      'Ce mot de passe est trop courant. Choisissez une phrase de passe plus personnelle.',
      [{ field: 'newPassword', message: 'Mot de passe trop courant ou compromis.' }],
    );
  }
}
