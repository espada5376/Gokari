import { describe, expect, it } from 'vitest';
import { CSV_BOM, csvHeader, csvLine, neutralizeFormula, num, text } from '../../src/lib/csv';

describe('neutralisation des formules (11.10)', () => {
  it.each(['=SUM(A1)', '+33', '-2+3', '@cmd', '  =1+1', '\t=1', '\rx'])(
    'neutralise %s',
    (value) => {
      expect(neutralizeFormula(value).startsWith("'")).toBe(true);
    },
  );

  it('laisse les textes ordinaires intacts', () => {
    expect(neutralizeFormula('Riz parfumé')).toBe('Riz parfumé');
    expect(neutralizeFormula('RIZ-25')).toBe('RIZ-25');
  });

  it('préserve les nombres légitimes dans les colonnes numériques', () => {
    expect(csvLine([num('-4'), num('1 250,5')])).toBe('-4;1 250,5\r\n');
  });

  it('neutralise les valeurs textuelles négatives', () => {
    expect(csvLine([text('-4')])).toBe("'-4\r\n");
  });
});

describe('échappement CSV', () => {
  it('échappe séparateurs, guillemets et retours à la ligne', () => {
    expect(csvLine([text('a;b'), text('dit "oui"'), text('l1\nl2')])).toBe(
      '"a;b";"dit ""oui""";"l1\nl2"\r\n',
    );
  });

  it('combine échappement et neutralisation', () => {
    expect(csvLine([text('=1;2')])).toBe(`"'=1;2"\r\n`);
  });

  it('écrit les en-têtes et cellules vides', () => {
    expect(csvHeader(['Nom', 'SKU'])).toBe('Nom;SKU\r\n');
    expect(csvLine([text(null), num(undefined)])).toBe(';\r\n');
    expect(CSV_BOM).toBe('﻿');
  });
});
