import { parseUserQuantity } from '@gokari/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ApiError, api } from '../lib/api';
import type { Category, Product, Unit } from '../lib/types';
import { ErrorBanner } from './common';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';
import { Field, Input, Select, Textarea } from './ui/input';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
  onSaved?: (product: Product) => void;
}

/** Création ou modification d'un produit. Le SKU est immuable ; l'unité l'est dès le premier mouvement. */
export function ProductFormDialog({ open, onOpenChange, product, onSaved }: Props) {
  const queryClient = useQueryClient();
  const editing = Boolean(product);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    description: '',
    categoryId: '',
    unitId: '',
    minThreshold: '',
  });

  useEffect(() => {
    if (open) {
      setForm({
        name: product?.name ?? '',
        sku: product?.sku ?? '',
        description: product?.description ?? '',
        categoryId: product?.category.id ?? '',
        unitId: product?.unit.id ?? '',
        minThreshold: product?.minThreshold?.replace('.', ',') ?? '',
      });
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product]);

  const categories = useQuery({
    queryKey: ['categories', 'options'],
    queryFn: () => api.get<Pick<Category, 'id' | 'name'>[]>('/categories/options'),
    enabled: open,
  });
  const units = useQuery({
    queryKey: ['units', 'ACTIVE'],
    queryFn: () => api.get<Unit[]>('/units?status=ACTIVE'),
    enabled: open,
  });

  const unitLocked = editing && (product?.movementCount ?? 1) > 0;

  const mutation = useMutation({
    mutationFn: async () => {
      const threshold =
        form.minThreshold.trim() === '' ? null : parseUserQuantity(form.minThreshold);
      const common = {
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        minThreshold: threshold,
      };
      if (product) {
        return api.patch<Product>(
          `/products/${product.id}`,
          unitLocked ? common : { ...common, unitId: form.unitId },
        );
      }
      return api.post<Product>('/products', { ...common, sku: form.sku, unitId: form.unitId });
    },
    onSuccess: (saved) => {
      toast.success(editing ? 'Produit modifié.' : 'Produit créé.');
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      onOpenChange(false);
      onSaved?.(saved);
    },
  });

  const err = (field: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === field)?.message
      : undefined;

  // Une catégorie ou unité désactivée reste affichée pour le produit existant, sans être sélectionnable.
  const categoryOptions = categories.data ?? [];
  const showCurrentCategory = product && !categoryOptions.some((c) => c.id === product.category.id);

  function submit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? 'Modifier le produit' : 'Nouveau produit'}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ErrorBanner
          error={
            mutation.error && !(mutation.error instanceof ApiError && mutation.error.details.length)
              ? mutation.error
              : null
          }
        />
        <Field id="p-name" label="Nom" error={err('name')}>
          <Input
            id="p-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </Field>
        <Field
          id="p-sku"
          label="SKU"
          error={err('sku')}
          hint={
            editing
              ? 'Le SKU est immuable.'
              : 'Lettres, chiffres, tirets et underscores. Immuable après création.'
          }
        >
          <Input
            id="p-sku"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            disabled={editing}
            required
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="p-category" label="Catégorie" error={err('categoryId')}>
            <Select
              id="p-category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
            >
              <option value="">Choisir…</option>
              {showCurrentCategory ? (
                <option value={product!.category.id} disabled>
                  {product!.category.name} (désactivée)
                </option>
              ) : null}
              {categoryOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            id="p-unit"
            label="Unité"
            error={err('unitId')}
            hint={unitLocked ? 'Immuable : le produit a des mouvements.' : undefined}
          >
            <Select
              id="p-unit"
              value={form.unitId}
              onChange={(e) => setForm({ ...form, unitId: e.target.value })}
              disabled={unitLocked}
              required
            >
              <option value="">Choisir…</option>
              {product && !units.data?.some((u) => u.id === product.unit.id) ? (
                <option value={product.unit.id}>
                  {product.unit.name} ({product.unit.symbol})
                </option>
              ) : null}
              {units.data?.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.symbol})
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field
          id="p-threshold"
          label="Seuil minimal (facultatif)"
          error={err('minThreshold')}
          hint="Laisser vide : aucune alerte de stock faible."
        >
          <Input
            id="p-threshold"
            inputMode="decimal"
            value={form.minThreshold}
            onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
          />
        </Field>
        <Field id="p-description" label="Description (facultative)" error={err('description')}>
          <Textarea
            id="p-description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            maxLength={1000}
          />
        </Field>
        {!editing ? (
          <p className="text-xs text-slate-500">
            Le stock initial est nul : enregistrez ensuite une entrée de stock.
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {editing ? 'Enregistrer' : 'Créer le produit'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
