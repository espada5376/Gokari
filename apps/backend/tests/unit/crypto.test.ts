import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  decryptSecret,
  encryptSecret,
  generateRecoveryCode,
  generateTemporaryPassword,
  normalizeRecoveryCode,
  safeEqual,
} from '../../src/lib/crypto';

const KEY = randomBytes(32).toString('base64');

describe('chiffrement des secrets TOTP', () => {
  it('chiffre et déchiffre (AES-256-GCM)', () => {
    const payload = encryptSecret('JBSWY3DPEHPK3PXP', KEY);
    expect(payload).not.toContain('JBSWY3DPEHPK3PXP');
    expect(decryptSecret(payload, KEY)).toBe('JBSWY3DPEHPK3PXP');
  });

  it('utilise un IV aléatoire', () => {
    expect(encryptSecret('x', KEY)).not.toBe(encryptSecret('x', KEY));
  });

  it('détecte une altération', () => {
    const [v, iv, tag] = encryptSecret('secret', KEY).split('.');
    const [, , , otherData] = encryptSecret('autre', KEY).split('.');
    const tampered = [v, iv, tag, otherData].join('.');
    expect(() => decryptSecret(tampered, KEY)).toThrow();
  });

  it('refuse une autre clé', () => {
    const payload = encryptSecret('secret', KEY);
    expect(() => decryptSecret(payload, randomBytes(32).toString('base64'))).toThrow();
  });
});

describe('codes et mots de passe générés', () => {
  it('génère des codes de récupération de 128 bits', () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(/^([0-9a-f]{4}-){7}[0-9a-f]{4}$/);
    expect(normalizeRecoveryCode(code)).toHaveLength(32);
    expect(normalizeRecoveryCode(code.toUpperCase().replace(/-/g, ' '))).toBe(
      normalizeRecoveryCode(code),
    );
  });

  it('génère des mots de passe temporaires sans caractère ambigu', () => {
    const values = new Set(Array.from({ length: 50 }, () => generateTemporaryPassword()));
    expect(values.size).toBe(50);
    for (const v of values) {
      expect(v).toHaveLength(17);
      expect(v).not.toMatch(/[0O1lI]/);
    }
  });

  it('compare en temps constant', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});
