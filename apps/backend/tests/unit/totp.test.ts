import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  hotp,
  otpauthUri,
  totpAt,
  verifyTotp,
} from '../../src/lib/totp';

// Vecteurs de test RFC 6238 (SHA-1) : secret ASCII "12345678901234567890".
const SECRET = base32Encode(Buffer.from('12345678901234567890', 'ascii'));

describe('TOTP RFC 6238', () => {
  it('encode et décode en base32', () => {
    expect(SECRET).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(base32Decode(SECRET).toString('ascii')).toBe('12345678901234567890');
  });

  it.each([
    [59, '287082'],
    [1111111109, '081804'],
    [1234567890, '005924'],
    [2000000000, '279037'],
  ])('produit le code attendu à t=%s', (seconds, expected) => {
    expect(totpAt(SECRET, Number(seconds) * 1000)).toBe(expected);
  });

  it('respecte HOTP RFC 4226 (compteur 0)', () => {
    expect(hotp(Buffer.from('12345678901234567890'), 0n)).toBe('755224');
  });

  it('accepte une tolérance de ±30 s et rien au-delà', () => {
    const now = 1234567890 * 1000;
    const code = totpAt(SECRET, now);
    expect(verifyTotp(SECRET, code, now + 30_000, null)).not.toBe(null);
    expect(verifyTotp(SECRET, code, now - 30_000, null)).not.toBe(null);
    expect(verifyTotp(SECRET, code, now + 90_000, null)).toBe(null);
  });

  it('interdit la réutilisation d’un code déjà accepté', () => {
    const now = 1234567890 * 1000;
    const code = totpAt(SECRET, now);
    const step = verifyTotp(SECRET, code, now, null);
    expect(step).not.toBe(null);
    expect(verifyTotp(SECRET, code, now, step)).toBe(null);
  });

  it('refuse un format invalide', () => {
    expect(verifyTotp(SECRET, '12345', Date.now(), null)).toBe(null);
    expect(verifyTotp(SECRET, 'abcdef', Date.now(), null)).toBe(null);
  });

  it('construit une URI otpauth compatible', () => {
    const uri = otpauthUri(SECRET, 'admin', 'GOKARI');
    expect(uri).toMatch(/^otpauth:\/\/totp\/GOKARI%3Aadmin\?/);
    expect(uri).toContain('secret=' + SECRET);
    expect(uri).toContain('period=30');
  });
});
