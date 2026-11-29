import { describe, expect, it } from 'vitest';
import {
  addQuantities,
  compareQuantities,
  fromScaled,
  normalizeQuantity,
  parseQuantity,
} from '../src/decimal';

describe('parseQuantity', () => {
  it('normalise les zéros non significatifs (12.5000 -> 12.5)', () => {
    expect(parseQuantity('12.5000')).toEqual({ ok: true, scaled: 12500n, value: '12.5' });
  });

  it('accepte trois décimales exactement', () => {
    expect(parseQuantity('0.001')).toEqual({ ok: true, scaled: 1n, value: '0.001' });
  });

  it('refuse plus de trois décimales significatives sans arrondir', () => {
    expect(parseQuantity('1.2345')).toEqual({ ok: false, error: 'TOO_MANY_DECIMALS' });
  });

  it('accepte les quantités signées', () => {
    expect(parseQuantity('-4')).toEqual({ ok: true, scaled: -4000n, value: '-4' });
    expect(parseQuantity('+3.5')).toEqual({ ok: true, scaled: 3500n, value: '3.5' });
  });

  it('normalise -0 en 0', () => {
    expect(parseQuantity('-0.000')).toEqual({ ok: true, scaled: 0n, value: '0' });
  });

  it('respecte la borne NUMERIC(12,3)', () => {
    expect(parseQuantity('999999999.999').ok).toBe(true);
    expect(parseQuantity('1000000000')).toEqual({ ok: false, error: 'TOO_LARGE' });
  });

  it('refuse les formats invalides', () => {
    for (const bad of ['', 'abc', '1,5', '1e3', '.5', '5.', '--1', null, undefined, {}]) {
      expect(parseQuantity(bad).ok).toBe(false);
    }
  });

  it('accepte un nombre JavaScript sans arrondi caché', () => {
    expect(parseQuantity(0.1)).toEqual({ ok: true, scaled: 100n, value: '0.1' });
    expect(parseQuantity(1e-7)).toEqual({ ok: false, error: 'FORMAT' });
  });
});

describe('calculs exacts', () => {
  it('additionne sans erreur de flottant (0.1 + 0.2 = 0.3)', () => {
    expect(addQuantities('0.1', '0.2')).toBe('0.3');
  });

  it('applique stock après = stock avant + variation', () => {
    expect(addQuantities('10', '-4')).toBe('6');
    expect(addQuantities('15', '-4')).toBe('11');
  });

  it('compare les quantités', () => {
    expect(compareQuantities('2', '10')).toBe(-1);
    expect(compareQuantities('10.000', '10')).toBe(0);
    expect(compareQuantities('-1', '0')).toBe(-1);
  });

  it('normalise les valeurs PostgreSQL', () => {
    expect(normalizeQuantity('1250.500')).toBe('1250.5');
    expect(normalizeQuantity(null)).toBeNull();
    expect(fromScaled(-1500n)).toBe('-1.5');
  });
});
