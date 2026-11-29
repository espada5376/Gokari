import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ArrowLeft, ArrowLeftRight, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useIsAdmin } from '../auth/AuthContext';
import { ConfirmDialog, ErrorBanner, PageHeader, Pagination } from '../components/common';
import { MovementDialog } from '../components/MovementDialog';
import { ProductFormDialog } from '../components/ProductFormDialog';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Field, Select } from '../components/ui/input';
import { api } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { Category, Movement, Product } from '../lib/types';
import { MovementsTable } from './MovementsTable';
import { StockBadge } from './ProductsPage';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isAdmin = useIsAdmin();
  const fmt = useFormatters();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const [confirm, setConfirm] = useState<'archive' | 'reactivate' | 'delete' | null>(null);
  const [newCategory, setNewCategory] = useState('');

  const product = useQuery({
    queryKey: ['products', 'detail', id],
    queryFn: ({ signal }) => api.get<Product>(`/products/${id}`, signal),
  });
  const movements = useQuery({
    queryKey: ['movements', 'product', id, page],
    queryFn: ({ signal }) =>
      api.list<Movement>(`/movements?productId=${id}&page=${page}&limit=10`, signal),
  });
  const categories = useQuery({
    queryKey: ['categories', 'options'],
    queryFn: () => api.get<Pick<Category, 'id' | 'name'>[]>('/categories/options'),
    enabled: confirm === 'reactivate',
  });

  const p = product.data;
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['products'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    void queryClient.invalidateQueries({ queryKey: ['alerts'] });
  };
  const categoryInactive = p ? !(categories.data ?? []).some((c) => c.id === p.category.id) : false;

  return (
    <>
      <Link
        to="/produits"
        className="mb-3 inline-flex items-center gap-1 text-sm text-slate-600 hover:underline"
      >
        <ArrowLeft className="size-4" /> Produits
      </Link>
      <ErrorBanner error={product.error} />
      {p ? (
        <>
          <PageHeader
            title={p.name}
            description={`SKU ${p.sku}`}
            actions={
              <>
                {p.status === 'ACTIVE' ? (
                  <>
                    <Button onClick={() => setMoving(true)}>
                      <ArrowLeftRight /> Mouvement
                    </Button>
                    <Button variant="outline" onClick={() => setEditing(true)}>
                      <Pencil /> Modifier
                    </Button>
                  </>
                ) : null}
                {isAdmin && p.status === 'ACTIVE' ? (
                  <Button variant="outline" onClick={() => setConfirm('archive')}>
                    <Archive /> Archiver
                  </Button>
                ) : null}
                {isAdmin && p.status === 'ARCHIVED' ? (
                  <Button variant="outline" onClick={() => setConfirm('reactivate')}>
                    <RotateCcw /> Réactiver
                  </Button>
                ) : null}
                {isAdmin && p.movementCount === 0 ? (
                  <Button variant="destructive" onClick={() => setConfirm('delete')}>
                    <Trash2 /> Supprimer
                  </Button>
                ) : null}
              </>
            }
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card>
              <CardContent>
                <p className="text-sm text-slate-600">Quantité disponible</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">
                  {fmt.quantity(p.quantity, p.unit.symbol)}
                </p>
                <div className="mt-2">
                  <StockBadge product={p} />
                </div>
              </CardContent>
            </Card>
            <Card className="md:col-span-2">
              <CardContent>
                <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Catégorie</dt>
                    <dd className="font-medium">
                      {p.category.name}
                      {p.category.status === 'DISABLED' ? ' (désactivée)' : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Unité</dt>
                    <dd className="font-medium">
                      {p.unit.name} ({p.unit.symbol})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Seuil minimal</dt>
                    <dd className="font-medium">
                      {p.minThreshold === null
                        ? 'Aucun (pas d’alerte)'
                        : fmt.quantity(p.minThreshold, p.unit.symbol)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Créé le</dt>
                    <dd className="font-medium">{fmt.dateTime(p.createdAt)}</dd>
                  </div>
                  {p.description ? (
                    <div className="sm:col-span-2">
                      <dt className="text-slate-500">Description</dt>
                      <dd className="whitespace-pre-wrap">{p.description}</dd>
                    </div>
                  ) : null}
                </dl>
              </CardContent>
            </Card>
          </div>
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Historique des mouvements</CardTitle>
            </CardHeader>
            <CardContent>
              <MovementsTable
                data={movements.data?.data ?? []}
                loading={movements.isLoading}
                showProduct={false}
              />
              <Pagination meta={movements.data?.meta} onPage={setPage} />
            </CardContent>
          </Card>

          <ProductFormDialog
            open={editing}
            onOpenChange={setEditing}
            product={p}
            onSaved={refresh}
          />
          <MovementDialog open={moving} onOpenChange={setMoving} product={p} />
          <ConfirmDialog
            open={confirm === 'archive'}
            onOpenChange={(o) => !o && setConfirm(null)}
            title="Archiver ce produit ?"
            message="Le stock et l’historique sont conservés, mais aucun mouvement ne sera plus possible et l’alerte éventuelle sera résolue."
            confirmLabel="Archiver"
            onConfirm={async () => {
              await api.post(`/products/${p.id}/archive`);
              toast.success('Produit archivé.');
              refresh();
            }}
          />
          <ConfirmDialog
            open={confirm === 'reactivate'}
            onOpenChange={(o) => !o && setConfirm(null)}
            title="Réactiver ce produit ?"
            message={
              categoryInactive ? (
                <Field
                  id="react-cat"
                  label="La catégorie actuelle est désactivée : choisissez une catégorie active"
                >
                  <Select
                    id="react-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    <option value="">Choisir…</option>
                    {categories.data?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : (
                'Le produit retrouve son stock, son seuil et la surveillance des alertes.'
              )
            }
            confirmLabel="Réactiver"
            onConfirm={async () => {
              await api.post(
                `/products/${p.id}/reactivate`,
                categoryInactive && newCategory ? { categoryId: newCategory } : {},
              );
              toast.success('Produit réactivé.');
              refresh();
            }}
          />
          <ConfirmDialog
            open={confirm === 'delete'}
            onOpenChange={(o) => !o && setConfirm(null)}
            title="Supprimer définitivement ?"
            destructive
            message={`Cette opération est irréversible. Le SKU ${p.sku} restera réservé et ne pourra pas être réutilisé.`}
            confirmLabel="Supprimer définitivement"
            onConfirm={async () => {
              await api.delete(`/products/${p.id}`);
              toast.success('Produit supprimé.');
              refresh();
              navigate('/produits');
            }}
          />
        </>
      ) : null}
    </>
  );
}
