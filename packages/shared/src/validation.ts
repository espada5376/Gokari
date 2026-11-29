import { z } from 'zod';
import { parseQuantity, type QuantityError } from './decimal';
import { MOVEMENT_TYPES, PRODUCT_STATUSES, CATALOG_STATUSES } from './constants';

/** Supprime les espaces périphériques et réduit les espaces multiples. */
export function normalizeSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

/** Texte facultatif : vide après normalisation => null. */
function optionalText(max: number, label: string) {
  return z
    .union([z.string(), z.null()])
    .optional()
    .transform((v) => (v == null ? null : v.trim() === '' ? null : v.trim()))
    .refine((v) => v === null || v.length <= max, {
      message: `${label} ne doit pas dépasser ${max} caractères.`,
    });
}

const NO_CONTROL_CHARS = /^[^\p{Cc}\p{Cf}\p{Co}\p{Cn}]*$/u;

const QUANTITY_MESSAGES: Record<QuantityError, string> = {
  FORMAT: 'La quantité doit être un nombre décimal (point comme séparateur).',
  TOO_MANY_DECIMALS: 'La quantité accepte au maximum trois décimales.',
  TOO_LARGE: 'La quantité dépasse la valeur maximale autorisée (999 999 999,999).',
};

/** Quantité décimale exacte, renvoyée sous forme de chaîne canonique. */
export const quantitySchema = z.union([z.string(), z.number()]).transform((value, ctx) => {
  const parsed = parseQuantity(value);
  if (!parsed.ok) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: QUANTITY_MESSAGES[parsed.error] });
    return z.NEVER;
  }
  return parsed.value;
});

export const uuidSchema = z.string().uuid({ message: 'Identifiant invalide.' });

// ---------------------------------------------------------------- Comptes

export const usernameSchema = z
  .string({ required_error: 'Le username est obligatoire.' })
  .trim()
  .min(3, 'Le username doit contenir au moins 3 caractères.')
  .max(30, 'Le username ne doit pas dépasser 30 caractères.')
  .regex(
    /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/,
    'Lettres ASCII, chiffres, points, tirets et underscores uniquement, sans espace, sans commencer ni finir par un symbole.',
  );

/**
 * Politique de mot de passe (3.4.1) : 12 caractères minimum, phrases de passe
 * et espaces autorisés, aucune règle de composition, aucune troncature.
 * La borne haute évite les abus (hachage coûteux) et provoque un refus, jamais une troncature.
 * La vérification contre les mots de passe courants est faite côté backend.
 */
export const passwordSchema = z
  .string({ required_error: 'Le mot de passe est obligatoire.' })
  .min(12, 'Le mot de passe doit contenir au moins 12 caractères.')
  .max(256, 'Le mot de passe ne doit pas dépasser 256 caractères.');

export const fullNameSchema = z
  .string({ required_error: 'Le nom complet est obligatoire.' })
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(2, 'Le nom complet doit contenir au moins 2 caractères.')
      .max(150, 'Le nom complet ne doit pas dépasser 150 caractères.')
      .regex(NO_CONTROL_CHARS, 'Le nom complet contient des caractères non autorisés.'),
  );

export const emailSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (v == null || v.trim() === '' ? null : v.trim()))
  .refine((v) => v === null || (v.length <= 254 && z.string().email().safeParse(v).success), {
    message: 'Adresse e-mail invalide.',
  });

export const phoneSchema = z
  .union([z.string(), z.null()])
  .optional()
  .transform((v) => (v == null || v.trim() === '' ? null : normalizeSpaces(v)))
  .refine((v) => v === null || /^\+?[0-9 ().-]{6,20}$/.test(v), {
    message: 'Numéro de téléphone invalide.',
  });

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Le username est obligatoire.').max(64),
  password: z.string().min(1, 'Le mot de passe est obligatoire.').max(256),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Le mot de passe actuel est obligatoire.').max(256),
  newPassword: passwordSchema,
});

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Le code doit contenir 6 chiffres.');

export const mfaVerifySchema = z.union([
  z.object({ code: totpCodeSchema }),
  z.object({ recoveryCode: z.string().trim().min(8).max(64) }),
]);

export const createManagerSchema = z.object({
  fullName: fullNameSchema,
  username: usernameSchema,
  email: emailSchema,
  phone: phoneSchema,
});

export const updateProfileSchema = z.object({
  fullName: fullNameSchema.optional(),
  email: emailSchema,
  phone: phoneSchema,
  currentPassword: z.string().max(256).optional(),
  totpCode: totpCodeSchema.optional(),
});

// ---------------------------------------------------------------- Catalogue

export const categoryInputSchema = z.object({
  name: z
    .string({ required_error: 'Le nom est obligatoire.' })
    .transform(normalizeSpaces)
    .pipe(
      z
        .string()
        .min(2, 'Le nom doit contenir au moins 2 caractères.')
        .max(100, 'Le nom ne doit pas dépasser 100 caractères.')
        .regex(NO_CONTROL_CHARS, 'Le nom contient des caractères non autorisés.'),
    ),
  description: optionalText(500, 'La description'),
});

export const unitInputSchema = z.object({
  name: z
    .string({ required_error: 'Le nom est obligatoire.' })
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(50, 'Le nom ne doit pas dépasser 50 caractères.')
    .regex(NO_CONTROL_CHARS, 'Le nom contient des caractères non autorisés.'),
  symbol: z
    .string({ required_error: 'Le symbole est obligatoire.' })
    .trim()
    .min(1, 'Le symbole est obligatoire.')
    .max(10, 'Le symbole ne doit pas dépasser 10 caractères.')
    .regex(NO_CONTROL_CHARS, 'Le symbole contient des caractères non autorisés.'),
});

export const skuSchema = z
  .string({ required_error: 'Le SKU est obligatoire.' })
  .trim()
  .min(2, 'Le SKU doit contenir au moins 2 caractères.')
  .max(50, 'Le SKU ne doit pas dépasser 50 caractères.')
  .regex(/^[A-Za-z0-9_-]+$/, 'Le SKU accepte uniquement lettres, chiffres, tirets et underscores.');

export const productNameSchema = z
  .string({ required_error: 'Le nom est obligatoire.' })
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(2, 'Le nom doit contenir au moins 2 caractères.')
      .max(150, 'Le nom ne doit pas dépasser 150 caractères.')
      .regex(NO_CONTROL_CHARS, 'Le nom contient des caractères non autorisés.'),
  );

export const thresholdSchema = z
  .union([quantitySchema, z.null()])
  .optional()
  .refine((v) => v == null || !v.startsWith('-'), {
    message: 'Le seuil minimal doit être supérieur ou égal à zéro.',
  });

export const createProductSchema = z.object({
  name: productNameSchema,
  sku: skuSchema,
  description: optionalText(1000, 'La description'),
  categoryId: uuidSchema,
  unitId: uuidSchema,
  minThreshold: thresholdSchema,
});

/** Le SKU est immuable : il est volontairement absent de ce schéma. */
export const updateProductSchema = z
  .object({
    name: productNameSchema.optional(),
    description: optionalText(1000, 'La description'),
    categoryId: uuidSchema.optional(),
    unitId: uuidSchema.optional(),
    minThreshold: thresholdSchema,
  })
  .strict();

export const productStatusSchema = z.enum(PRODUCT_STATUSES);
export const catalogStatusSchema = z.enum(CATALOG_STATUSES);

// ---------------------------------------------------------------- Mouvements

const reasonSchema = optionalText(500, 'Le motif');

export const createMovementSchema = z
  .object({
    productId: uuidSchema,
    type: z.enum(MOVEMENT_TYPES, { errorMap: () => ({ message: 'Type de mouvement invalide.' }) }),
    quantity: quantitySchema,
    reason: reasonSchema,
  })
  .superRefine((input, ctx) => {
    const negative = input.quantity.startsWith('-');
    const zero = input.quantity === '0';
    if (input.type === 'ADJUSTMENT') {
      if (zero) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['quantity'],
          message: "La quantité d'un ajustement ne peut pas être nulle.",
        });
      }
      if (input.reason === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['reason'],
          message: 'Le motif est obligatoire pour un ajustement.',
        });
      }
    } else if (zero || negative) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['quantity'],
        message: 'La quantité doit être strictement positive.',
      });
    }
  });

export type CreateMovementInput = z.infer<typeof createMovementSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type CategoryInput = z.infer<typeof categoryInputSchema>;
export type UnitInput = z.infer<typeof unitInputSchema>;

// ---------------------------------------------------------------- Paramètres

export const updateSettingsSchema = z
  .object({
    version: z.number().int().min(1),
    companyName: z
      .string()
      .transform(normalizeSpaces)
      .pipe(z.string().min(1, "Le nom de l'entreprise est obligatoire.").max(150))
      .optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    decimalSeparator: z.enum([',', '.']).optional(),
    thousandsSeparator: z.enum([' ', '.', ',', '']).optional(),
  })
  .strict();

// ---------------------------------------------------------------- Pagination

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1, 'La page doit être supérieure ou égale à 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100, 'La limite maximale est de 100 éléments par page.')
    .default(20),
});
