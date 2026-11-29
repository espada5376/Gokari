import { describe, expect, it } from 'vitest';
import {
  categoryInputSchema,
  createMovementSchema,
  createProductSchema,
  passwordSchema,
  skuSchema,
  thresholdSchema,
  updateProductSchema,
  usernameSchema,
} from '../src/validation';

const PRODUCT_ID = '6f1c4b0e-8a5b-4c39-9f1e-2a3b4c5d6e7f';

describe('usernameSchema (3.8)', () => {
  it('accepte un username valide et supprime les espaces périphériques', () => {
    expect(usernameSchema.parse('  ama.koffi_2 ')).toBe('ama.koffi_2');
  });

  it.each(['ab', 'a'.repeat(31), '.ama', 'ama-', 'ama koffi', 'amé', 'ama@x'])(
    'refuse %s',
    (value) => {
      expect(usernameSchema.safeParse(value).success).toBe(false);
    },
  );
});

describe('passwordSchema (3.4.1)', () => {
  it('impose 12 caractères minimum', () => {
    expect(passwordSchema.safeParse('court').success).toBe(false);
    expect(passwordSchema.safeParse('une phrase de passe').success).toBe(true);
  });

  it('refuse sans tronquer au-delà de 256 caractères', () => {
    expect(passwordSchema.safeParse('a'.repeat(257)).success).toBe(false);
  });
});

describe('skuSchema (4.4.2)', () => {
  it('accepte lettres, chiffres, tirets et underscores', () => {
    expect(skuSchema.parse(' RIZ-25_KG ')).toBe('RIZ-25_KG');
  });

  it.each(['A', 'RIZ 25', 'RIZ.25', 'é1', 'x'.repeat(51)])('refuse %s', (value) => {
    expect(skuSchema.safeParse(value).success).toBe(false);
  });
});

describe('createProductSchema', () => {
  const base = {
    name: '  Riz   parfumé  ',
    sku: 'RIZ-25',
    categoryId: PRODUCT_ID,
    unitId: PRODUCT_ID,
  };

  it('normalise le nom et la description vide', () => {
    const parsed = createProductSchema.parse({ ...base, description: '   ' });
    expect(parsed.name).toBe('Riz parfumé');
    expect(parsed.description).toBeNull();
  });

  it('accepte un seuil nul et refuse un seuil négatif', () => {
    expect(createProductSchema.parse({ ...base, minThreshold: '0' }).minThreshold).toBe('0');
    expect(createProductSchema.safeParse({ ...base, minThreshold: '-1' }).success).toBe(false);
  });

  it('interdit la modification du SKU', () => {
    expect(updateProductSchema.safeParse({ sku: 'AUTRE' }).success).toBe(false);
  });

  it('accepte la suppression du seuil', () => {
    expect(thresholdSchema.parse(null)).toBeNull();
  });
});

describe('createMovementSchema (section 7)', () => {
  it('accepte une entrée strictement positive avec motif facultatif', () => {
    const parsed = createMovementSchema.parse({
      productId: PRODUCT_ID,
      type: 'ENTRY',
      quantity: '5.000',
    });
    expect(parsed.quantity).toBe('5');
    expect(parsed.reason).toBeNull();
  });

  it.each(['0', '-1'])('refuse une sortie de quantité %s', (quantity) => {
    expect(
      createMovementSchema.safeParse({ productId: PRODUCT_ID, type: 'EXIT', quantity }).success,
    ).toBe(false);
  });

  it('exige un motif pour un ajustement', () => {
    const result = createMovementSchema.safeParse({
      productId: PRODUCT_ID,
      type: 'ADJUSTMENT',
      quantity: '-2',
      reason: '   ',
    });
    expect(result.success).toBe(false);
  });

  it('accepte un ajustement négatif motivé et refuse un ajustement nul', () => {
    expect(
      createMovementSchema.safeParse({
        productId: PRODUCT_ID,
        type: 'ADJUSTMENT',
        quantity: '-2',
        reason: 'Casse constatée',
      }).success,
    ).toBe(true);
    expect(
      createMovementSchema.safeParse({
        productId: PRODUCT_ID,
        type: 'ADJUSTMENT',
        quantity: '0',
        reason: 'x',
      }).success,
    ).toBe(false);
  });

  it('limite le motif à 500 caractères', () => {
    expect(
      createMovementSchema.safeParse({
        productId: PRODUCT_ID,
        type: 'ENTRY',
        quantity: '1',
        reason: 'x'.repeat(501),
      }).success,
    ).toBe(false);
  });
});

describe('categoryInputSchema', () => {
  it('normalise les espaces multiples', () => {
    expect(categoryInputSchema.parse({ name: ' Produits   frais ' }).name).toBe('Produits frais');
  });
});
