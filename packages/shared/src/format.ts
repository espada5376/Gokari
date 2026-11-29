import { normalizeQuantity } from './decimal';

export interface NumberFormatOptions {
  decimalSeparator: ',' | '.';
  thousandsSeparator: ' ' | '.' | ',' | '';
}

export const DEFAULT_NUMBER_FORMAT: NumberFormatOptions = {
  decimalSeparator: ',',
  thousandsSeparator: ' ',
};

/**
 * Formate une quantité pour l'affichage sans perte de précision (12.6) :
 * "1250.500" -> "1 250,5". La valeur métier d'origine n'est jamais modifiée.
 */
export function formatQuantity(
  value: string | null | undefined,
  options: NumberFormatOptions = DEFAULT_NUMBER_FORMAT,
): string {
  if (value == null) return '';
  const canonical = normalizeQuantity(value) ?? '';
  const negative = canonical.startsWith('-');
  const [intPart = '0', decPart] = (negative ? canonical.slice(1) : canonical).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, options.thousandsSeparator);
  return `${negative ? '-' : ''}${grouped}${decPart ? options.decimalSeparator + decPart : ''}`;
}

/** Convertit une saisie utilisateur ("1 250,5") en valeur canonique pour l'API ("1250.5"). */
export function parseUserQuantity(input: string): string {
  return input.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
}
