import {
  MOVEMENT_TYPES,
  addQuantities,
  parseQuantity,
  parseUserQuantity,
  type MovementType,
} from '@gokari/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError, api, newIdempotencyKey, request } from '../lib/api';
import { useFormatters } from '../lib/format';
import { MOVEMENT_LABELS } from '../lib/labels';
import type { Movement, Product } from '../lib/types';
import { ErrorBanner } from './common';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { Field, Input, Select, Textarea } from './ui/input';

/**
 * Saisie d'un mouvement ENTRY, EXIT ou ADJUSTMENT.
 * Une clé d'idempotence est créée à l'ouverture et réutilisée si la même
 * saisie est renvoyée après une réponse perdue : aucun doublon possible.
 */
export function MovementDialog({
  open,
  onOpenChange,
  product: fixedProduct,
  defaultType = 'ENTRY',
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
  defaultType?: MovementType;
}) {
  const fmt = useFormatters();
  const queryClient = useQueryClient();
  const keyRef = useRef(newIdempotencyKey());
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState(fixedProduct?.id ?? '');
  const [type, setType] = useState<MovementType>(defaultType);
  const [quantity, setQuantity] = useState('');
  const [sign, setSign] = useState<'+' | '-'>('+');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) {
      keyRef.current = newIdempotencyKey();
      setProductId(fixedProduct?.id ?? '');
      setType(defaultType);
      setQuantity('');
      setSign('+');
      setReason('');
      setSearch('');
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const products = useQuery({
    queryKey: ['products', 'picker', search],
    queryFn: () =>
      api.list<Product>(`/products?status=ACTIVE&limit=50&q=${encodeURIComponent(search)}`),
    enabled: open && !fixedProduct,
  });
  const selected = fixedProduct ?? products.data?.data.find((p) => p.id === productId);

  const normalized = parseUserQuantity(quantity);
  const signed = type === 'ADJUSTMENT' && sign === '-' ? `-${normalized}` : normalized;
  const parsed = parseQuantity(signed);
  const preview =
    selected && parsed.ok && quantity
      ? addQuantities(selected.quantity, type === 'EXIT' ? `-${parsed.value}` : parsed.value)
      : null;

  const mutation = useMutation({
    mutationFn: () =>
      request<Movement>('/movements', {
        method: 'POST',
        body: { productId: selected?.id, type, quantity: signed, reason: reason.trim() || null },
        idempotencyKey: keyRef.current,
      }),
    onSuccess: (result) => {
      toast.success(
        result.replayed
          ? 'Ce mouvement était déjà enregistré (aucun doublon créé).'
          : `${MOVEMENT_LABELS[type]} enregistrée : stock ${fmt.quantity(result.data.stockAfter, result.data.unitSymbol)}.`,
      );
      for (const key of [['products'], ['movements'], ['dashboard'], ['alerts']]) {
        void queryClient.invalidateQueries({ queryKey: key });
      }
      onOpenChange(false);
    },
    onError: (error) => {
      // Échec confirmé par le serveur (aucune mutation) : une nouvelle saisie utilise une nouvelle clé.
      if (error instanceof ApiError && error.status !== 0) keyRef.current = newIdempotencyKey();
    },
  });

  const err = (field: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === field)?.message
      : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Nouveau mouvement de stock">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorBanner error={mutation.error} />
        {fixedProduct ? (
          <p className="rounded-md bg-slate-50 px-3 py-2 text-sm">
            <span className="font-medium">{fixedProduct.name}</span> · {fixedProduct.sku}
          </p>
        ) : (
          <>
            <Field id="m-search" label="Rechercher un produit">
              <Input
                id="m-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom ou SKU"
              />
            </Field>
            <Field id="m-product" label="Produit" error={err('productId')}>
              <Select
                id="m-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                required
              >
                <option value="">Choisir…</option>
                {products.data?.data.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku}) — {fmt.quantity(p.quantity, p.unit.symbol)}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Type</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {MOVEMENT_TYPES.map((t) => (
              <label
                key={t}
                className={`cursor-pointer rounded-md border px-3 py-2 text-center text-sm ${type === t ? 'border-brand-600 bg-brand-50 font-medium' : 'border-slate-300'}`}
              >
                <input
                  type="radio"
                  name="type"
                  value={t}
                  checked={type === t}
                  onChange={() => setType(t)}
                  className="sr-only"
                />
                {MOVEMENT_LABELS[t]}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex gap-2">
          {type === 'ADJUSTMENT' ? (
            <Field id="m-sign" label="Sens">
              <Select
                id="m-sign"
                value={sign}
                onChange={(e) => setSign(e.target.value as '+' | '-')}
              >
                <option value="+">Augmenter (+)</option>
                <option value="-">Diminuer (−)</option>
              </Select>
            </Field>
          ) : null}
          <div className="flex-1">
            <Field
              id="m-quantity"
              label={`Quantité${selected ? ` (${selected.unit.symbol})` : ''}`}
              error={err('quantity')}
              hint="Jusqu’à 3 décimales."
            >
              <Input
                id="m-quantity"
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </Field>
          </div>
        </div>

        <Field
          id="m-reason"
          label={type === 'ADJUSTMENT' ? 'Motif (obligatoire)' : 'Motif (facultatif)'}
          error={err('reason')}
        >
          <Textarea
            id="m-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
          />
        </Field>

        {selected ? (
          <p className="text-sm text-slate-600">
            Stock actuel : <strong>{fmt.quantity(selected.quantity, selected.unit.symbol)}</strong>
            {preview !== null ? (
              <>
                {' '}
                → après l’opération :{' '}
                <strong className={preview.startsWith('-') ? 'text-red-700' : ''}>
                  {fmt.quantity(preview, selected.unit.symbol)}
                </strong>
                {preview.startsWith('-') ? ' (stock insuffisant)' : ''}
              </>
            ) : null}
          </p>
        ) : null}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" loading={mutation.isPending} disabled={!selected}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
