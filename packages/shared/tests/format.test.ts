import { describe, expect, it } from 'vitest';
import { formatQuantity, parseUserQuantity } from '../src/format';

describe('formatQuantity', () => {
  it('applique la virgule décimale et l’espace des milliers (12.6)', () => {
    expect(formatQuantity('1250.500')).toBe('1 250,5');
  });

  it('conserve la précision enregistrée', () => {
    expect(formatQuantity('1234567.891')).toBe('1 234 567,891');
    expect(formatQuantity('-3')).toBe('-3');
    expect(formatQuantity('0')).toBe('0');
  });

  it('respecte des séparateurs configurés', () => {
    expect(formatQuantity('1250.5', { decimalSeparator: '.', thousandsSeparator: ',' })).toBe(
      '1,250.5',
    );
  });

  it('retourne une chaîne vide pour une valeur absente', () => {
    expect(formatQuantity(null)).toBe('');
  });
});

describe('parseUserQuantity', () => {
  it('convertit une saisie française en valeur API', () => {
    expect(parseUserQuantity('1 250,5')).toBe('1250.5');
    expect(parseUserQuantity('12')).toBe('12');
  });
});
