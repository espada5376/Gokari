import { describe, expect, it } from 'vitest';
import { TEMP_PASSWORD_TTL_MS } from '../src/constants';

describe('durée des mots de passe temporaires', () => {
  it('est définie à 72 heures', () => {
    expect(TEMP_PASSWORD_TTL_MS).toBe(72 * 60 * 60 * 1000);
  });
});
