import { describe, expect, it } from 'vitest';
import { ERROR_CODES } from '../src/errors';
import * as shared from '../src/index';

describe('codes d’erreur et exports publics', () => {
  it('expose les codes d’erreur applicatifs', () => {
    expect(ERROR_CODES.VALIDATION_ERROR).toBe('VALIDATION_ERROR');
    expect(ERROR_CODES.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
    expect(ERROR_CODES.INSUFFICIENT_STOCK).toBe('INSUFFICIENT_STOCK');
  });

  it('réexporte les principales constantes depuis le point d’entrée', () => {
    expect(shared.ROLES).toEqual(['ADMIN', 'GESTIONNAIRE']);
    expect(shared.MOVEMENT_TYPES).toEqual(['ENTRY', 'EXIT', 'ADJUSTMENT']);
    expect(shared.DEFAULT_TIMEZONE).toBe('Africa/Lome');
    expect(shared.ERROR_CODES).toBe(ERROR_CODES);
    expect(shared.parseQuantity('1.25')).toEqual({ ok: true, scaled: 1250n, value: '1.25' });
    expect(shared.formatQuantity('1.25')).toBe('1,25');
    expect(shared.createProductSchema.safeParse({}).success).toBe(false);
  });
});
