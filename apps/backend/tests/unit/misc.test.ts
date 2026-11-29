import { describe, expect, it } from 'vitest';
import { isCommonPassword } from '../../src/lib/common-passwords';
import { fromDatabase } from '../../src/lib/errors';
import { requestHash } from '../../src/lib/idempotency';
import { redact } from '../../src/lib/logger';
import { nextStage } from '../../src/modules/auth/stage';

describe('étapes de session', () => {
  const base = { role: 'GESTIONNAIRE', mfa_enabled: false, must_change_password: false };

  it('impose le MFA avant tout si activé', () => {
    expect(nextStage({ ...base, mfa_enabled: true, must_change_password: true }, false)).toBe(
      'MFA_REQUIRED',
    );
  });

  it('impose le changement du mot de passe temporaire', () => {
    expect(nextStage({ ...base, must_change_password: true }, false)).toBe(
      'PASSWORD_CHANGE_REQUIRED',
    );
  });

  it('impose la configuration MFA à l’ADMIN', () => {
    expect(nextStage({ ...base, role: 'ADMIN' }, false)).toBe('MFA_SETUP_REQUIRED');
    expect(nextStage({ ...base, role: 'ADMIN', mfa_enabled: true }, true)).toBe('FULL');
  });

  it('laisse le MFA facultatif au GESTIONNAIRE', () => {
    expect(nextStage(base, false)).toBe('FULL');
  });
});

describe('mots de passe courants', () => {
  it('refuse les mots de passe connus et répétitifs', () => {
    expect(isCommonPassword('Password1234')).toBe(true);
    expect(isCommonPassword('aaaaaaaaaaaaaaa')).toBe(true);
    expect(isCommonPassword('le riz du marché de Lomé')).toBe(false);
  });
});

describe('idempotence', () => {
  it('produit une empreinte stable indépendante de l’ordre des clés', () => {
    expect(requestHash({ a: 1, b: 'x' })).toBe(requestHash({ b: 'x', a: 1 }));
    expect(requestHash({ a: 1 })).not.toBe(requestHash({ a: 2 }));
  });
});

describe('expurgation des journaux', () => {
  it('masque les champs sensibles à toute profondeur', () => {
    const out = redact({
      username: 'ama',
      password: 'x',
      nested: { totpCode: '123456', csrfToken: 't' },
    }) as {
      username: string;
      password: string;
      nested: { totpCode: string; csrfToken: string };
    };
    expect(out.username).toBe('ama');
    expect(out.password).toBe('[EXPURGÉ]');
    expect(out.nested.totpCode).toBe('[EXPURGÉ]');
    expect(out.nested.csrfToken).toBe('[EXPURGÉ]');
  });
});

describe('traduction des erreurs PostgreSQL', () => {
  it('traduit le stock négatif en INSUFFICIENT_STOCK', () => {
    expect(
      fromDatabase({ code: '23514', constraint: 'stock_movements_stock_after_check' })?.code,
    ).toBe('INSUFFICIENT_STOCK');
  });

  it('traduit les unicités connues', () => {
    expect(fromDatabase({ code: '23505', constraint: 'sku_registry_pkey' })?.code).toBe(
      'SKU_TAKEN',
    );
    expect(fromDatabase({ code: '23505', constraint: 'units_symbol_ci' })?.code).toBe(
      'SYMBOL_TAKEN',
    );
  });

  it('traduit les exceptions GOKARI des triggers', () => {
    expect(fromDatabase({ code: 'P0001', message: 'GOKARI_STOCK_MISMATCH: x' })?.status).toBe(409);
    expect(fromDatabase({ code: 'P0001', message: 'GOKARI_UNIT_LOCKED: x' })?.code).toBe(
      'UNIT_LOCKED',
    );
  });

  it('ignore les erreurs inconnues', () => {
    expect(fromDatabase(new Error('x'))).toBe(null);
  });
});
