/**
 * Quantités décimales exactes (NUMERIC(12,3)).
 *
 * Les quantités circulent sous forme de chaînes ("12.5") et sont calculées
 * avec des entiers BigInt mis à l'échelle (x1000). Aucun nombre flottant
 * n'intervient dans les calculs métier (spécification 4.4.6 et 14.2.3).
 */

export const QUANTITY_SCALE = 3;
const FACTOR = 1000n;
/** 9 chiffres avant la virgule, 3 après. */
export const MAX_SCALED = 999_999_999_999n;

export type QuantityError = 'FORMAT' | 'TOO_MANY_DECIMALS' | 'TOO_LARGE';

export type ParseResult =
  { ok: true; scaled: bigint; value: string } | { ok: false; error: QuantityError };

const PATTERN = /^([+-])?(\d+)(?:\.(\d+))?$/;

/**
 * Analyse une quantité. Accepte une chaîne utilisant le point décimal
 * (ou un nombre JavaScript, converti en chaîne sans arrondi).
 * Les zéros décimaux non significatifs sont acceptés puis normalisés.
 */
export function parseQuantity(input: unknown): ParseResult {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { ok: false, error: 'FORMAT' };
    // Number#toString peut produire une notation exponentielle (1e-7).
    input = input.toString();
  }
  if (typeof input !== 'string') return { ok: false, error: 'FORMAT' };
  const match = PATTERN.exec(input.trim());
  if (!match) return { ok: false, error: 'FORMAT' };
  const sign = match[1] === '-' ? -1n : 1n;
  const intPart = match[2] ?? '0';
  const rawDecimals = match[3] ?? '';
  const decimals = rawDecimals.replace(/0+$/, '');
  if (decimals.length > QUANTITY_SCALE) return { ok: false, error: 'TOO_MANY_DECIMALS' };
  const scaledAbs = BigInt(intPart) * FACTOR + BigInt((decimals + '000').slice(0, 3));
  if (scaledAbs > MAX_SCALED) return { ok: false, error: 'TOO_LARGE' };
  const scaled = scaledAbs === 0n ? 0n : sign * scaledAbs;
  return { ok: true, scaled, value: fromScaled(scaled) };
}

/** Convertit une valeur mise à l'échelle en chaîne canonique ("12.5", "-3", "0"). */
export function fromScaled(scaled: bigint): string {
  const negative = scaled < 0n;
  const abs = negative ? -scaled : scaled;
  const intPart = abs / FACTOR;
  const decPart = (abs % FACTOR).toString().padStart(3, '0').replace(/0+$/, '');
  return `${negative ? '-' : ''}${intPart.toString()}${decPart ? '.' + decPart : ''}`;
}

/** Version qui lève une exception : réservée aux valeurs déjà validées (base de données). */
export function toScaled(value: string): bigint {
  const parsed = parseQuantity(value);
  if (!parsed.ok) throw new Error(`Quantité invalide : ${value}`);
  return parsed.scaled;
}

/** Normalise une valeur issue de PostgreSQL ("12.500" -> "12.5"). */
export function normalizeQuantity(value: string | null): string | null {
  return value === null ? null : fromScaled(toScaled(value));
}

export function addQuantities(a: string, b: string): string {
  return fromScaled(toScaled(a) + toScaled(b));
}

export function compareQuantities(a: string, b: string): -1 | 0 | 1 {
  const x = toScaled(a);
  const y = toScaled(b);
  return x < y ? -1 : x > y ? 1 : 0;
}
