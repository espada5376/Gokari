/**
 * Génération CSV (11.9, 11.10) : UTF-8 avec BOM, séparateur « ; »,
 * échappement RFC 4180 et neutralisation des formules pour les cellules texte.
 */
export const CSV_BOM = '﻿';
const SEPARATOR = ';';

export type CsvCell =
  | { kind: 'text'; value: string | null | undefined }
  | { kind: 'number' | 'date'; value: string | null | undefined };

/**
 * Neutralise une valeur textuelle susceptible d'être interprétée comme une
 * formule (=, +, -, @, tabulation, retour chariot, y compris après des espaces
 * ou des caractères de contrôle initiaux).
 */
export function neutralizeFormula(value: string): string {
  // eslint-disable-next-line no-control-regex -- contrôles ASCII neutralisés pour éviter l'injection de formules CSV.
  const dangerous = /^[\s\u0000-\u001f]*[=+\-@]/.test(value) || /^[\t\r]/.test(value);
  return dangerous ? `'${value}` : value;
}

function escape(value: string): string {
  return /[";\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function csvCell(cell: CsvCell): string {
  if (cell.value == null) return '';
  const raw = cell.kind === 'text' ? neutralizeFormula(cell.value) : cell.value;
  return escape(raw);
}

export function csvLine(cells: CsvCell[]): string {
  return cells.map(csvCell).join(SEPARATOR) + '\r\n';
}

export function csvHeader(labels: string[]): string {
  return csvLine(labels.map((value) => ({ kind: 'text', value })));
}

export const text = (value: string | null | undefined): CsvCell => ({ kind: 'text', value });
export const num = (value: string | null | undefined): CsvCell => ({ kind: 'number', value });
export const date = (value: string | null | undefined): CsvCell => ({ kind: 'date', value });
