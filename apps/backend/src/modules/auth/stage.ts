import type { Request } from 'express';
import type { SessionStage } from '@gokari/shared';

interface StageInput {
  role: string;
  mfa_enabled: boolean;
  must_change_password: boolean;
}

/**
 * Ordre des étapes après le mot de passe :
 * MFA (si activé) → changement du mot de passe temporaire → configuration MFA (ADMIN) → accès normal.
 */
export function nextStage(user: StageInput, mfaVerified: boolean): SessionStage {
  if (user.mfa_enabled && !mfaVerified) return 'MFA_REQUIRED';
  if (user.must_change_password) return 'PASSWORD_CHANGE_REQUIRED';
  if (user.role === 'ADMIN' && !user.mfa_enabled) return 'MFA_SETUP_REQUIRED';
  return 'FULL';
}

export function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) =>
    req.session.regenerate((err) => (err ? reject(err) : resolve())),
  );
}

export function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) =>
    req.session.save((err) => (err ? reject(err) : resolve())),
  );
}

export function destroySession(req: Request): Promise<void> {
  return new Promise((resolve) => req.session.destroy(() => resolve()));
}
