import {
  ERROR_CODES,
  fromScaled,
  normalizeQuantity,
  toScaled,
  type CreateMovementInput,
} from '@gokari/shared';
import type { Knex } from 'knex';
import { writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { iso } from '../../lib/http';
import type { RequestContext, SessionUser } from '../../types';
import { recalcAlert } from '../alerts/service';

/** Variation signée appliquée au stock (7.4.3, 7.5.4, 7.6.5). */
export function movementDelta(type: CreateMovementInput['type'], quantity: string): bigint {
  const scaled = toScaled(quantity);
  return type === 'EXIT' ? -scaled : scaled;
}

export function serializeMovement(row: Record<string, unknown>) {
  return {
    id: row.id,
    sequenceNo: String(row.sequence_no),
    productId: row.product_id,
    type: row.movement_type,
    quantity: normalizeQuantity(row.quantity as string | null),
    delta: normalizeQuantity(row.delta as string | null),
    stockBefore: normalizeQuantity(row.stock_before as string | null),
    stockAfter: normalizeQuantity(row.stock_after as string | null),
    reason: row.reason,
    createdAt: iso(row.created_at as Date | string | null),
    author: { id: row.author_id, username: row.author_username, fullName: row.author_full_name },
    // Snapshots historiques (INC-006)
    productName: row.product_name,
    productSku: row.product_sku,
    categoryName: row.category_name,
    unitName: row.unit_name,
    unitSymbol: row.unit_symbol,
    originalMovementId: row.original_movement_id,
    inventoryId: row.inventory_id,
  };
}

/**
 * Enregistre un mouvement ordinaire selon la séquence 7.11.2, dans la
 * transaction fournie (qui porte aussi la réservation d'idempotence) :
 * verrou du produit, contrôles, insertion avec snapshots, mise à jour du stock
 * (trigger PostgreSQL), recalcul de l'alerte, audit.
 */
export async function createMovement(
  trx: Knex.Transaction,
  ctx: RequestContext,
  user: SessionUser,
  input: CreateMovementInput,
  idempotencyKey: string,
) {
  // 1-3. Verrou puis vérification de l'existence et du statut.
  const product = await trx('products').where({ id: input.productId }).forUpdate().first();
  if (!product) throw errors.notFound('Produit introuvable.');
  if (product.status !== 'ACTIVE') {
    throw errors.conflict(
      ERROR_CODES.PRODUCT_ARCHIVED,
      'Aucun mouvement ordinaire n’est possible sur un produit archivé.',
    );
  }
  // (Blocage par inventaire IN_PROGRESS : module Inventaires non implémenté.)

  // 4-6. Lecture du stock sous verrou et contrôle de non-négativité.
  const before = toScaled(product.quantity);
  const delta = movementDelta(input.type, input.quantity);
  const after = before + delta;
  if (after < 0n) {
    throw errors.unprocessable(
      ERROR_CODES.INSUFFICIENT_STOCK,
      'Stock insuffisant : l’opération rendrait le stock négatif.',
      {
        available: fromScaled(before),
        requested: fromScaled(delta < 0n ? -delta : delta),
      },
    );
  }

  const category = await trx('categories').where({ id: product.category_id }).first();
  const unit = await trx('units').where({ id: product.unit_id }).first();

  // 7-8. Insertion ; le trigger met à jour products.quantity de façon atomique.
  const [movement] = await trx('stock_movements')
    .insert({
      product_id: product.id,
      movement_type: input.type,
      quantity: input.quantity,
      delta: fromScaled(delta),
      stock_before: fromScaled(before),
      stock_after: fromScaled(after),
      reason: input.reason,
      author_id: user.id,
      product_name: product.name,
      product_sku: product.sku,
      category_id: category.id,
      category_name: category.name,
      unit_id: unit.id,
      unit_name: unit.name,
      unit_symbol: unit.symbol,
      idempotency_key: idempotencyKey,
    })
    .returning('*');

  // 9. Recalcul de l'alerte dans la même transaction.
  const alert = await recalcAlert(trx, ctx, product.id, {
    operation: `MOVEMENT_${input.type}`,
    userId: user.id,
    resourceId: movement.id,
  });

  // 10. Audit (atomique avec le mouvement).
  await writeAudit(trx, ctx, {
    actor: { type: 'USER', userId: user.id, label: user.username },
    action: 'STOCK_MOVEMENT_CREATED',
    resourceType: 'stock_movement',
    resourceId: movement.id,
    result: 'SUCCESS',
    details: {
      productId: product.id,
      sku: product.sku,
      type: input.type,
      quantity: input.quantity,
      stockBefore: fromScaled(before),
      stockAfter: fromScaled(after),
    },
  });

  return {
    ...serializeMovement({
      ...movement,
      author_username: user.username,
      author_full_name: user.fullName,
    }),
    alert,
  };
}
