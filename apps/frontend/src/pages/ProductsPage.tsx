import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { ErrorBanner, PageHeader, Pagination } from '../components/common';
import { ProductFormDialog } from '../components/ProductFormDialog';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input, Select } from '../components/ui/input';
import { DataTable } from '../components/ui/table';
import { api, downloadCsv, errorMessage } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { Category, Product } from '../lib/types';

export function StockBadge({ product }: { product: Product }) {
  if (product.status === 'ARCHIVED') return <Badge>Archivé</Badge>;
  if (product.quantity === '0') return <Badge tone="danger">Rupture</Badge>;
  if (product.hasActiveAlert) return <Badge tone="warning">Stock faible</Badge>;
  return <Badge tone="success">Disponible</Badge>;
}

export function ProductsPage() {
  const navigate = useNavigate();
  const fmt = useFormatters();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'ARCHIVED' | ''>('ACTIVE');
  const [categoryId, setCategoryId] = useState('');
  const [stock, setStock] = useState('');
  const [creating, setCreating] = useState(false);

  const params = new URLSearchParams({ page: String(page), limit: '20' });
  if (q.trim()) params.set('q', q.trim());
  if (status) params.set('status', status);
  if (categoryId) params.set('categoryId', categoryId);
  if (stock) params.set('stock', stock);

  const products = useQuery({
    queryKey: ['products', params.toString()],
    queryFn: ({ signal }) => api.list<Product>(`/products?${params}`, signal),
    placeholderData: keepPreviousData,
  });
  const categories = useQuery({
    queryKey: ['categories', 'all-for-filter'],
    queryFn: () => api.list<Category>('/categories?limit=100'),
  });

  const columns: ColumnDef<Product>[] = [
    {
      header: 'Produit',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-slate-500">{row.original.sku}</p>
        </div>
      ),
    },
    { header: 'Catégorie', cell: ({ row }) => row.original.category.name },
    {
      header: 'Quantité',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {fmt.quantity(row.original.quantity, row.original.unit.symbol)}
        </span>
      ),
    },
    { header: 'Seuil', cell: ({ row }) => fmt.quantity(row.original.minThreshold) },
    { header: 'État', cell: ({ row }) => <StockBadge product={row.original} /> },
  ];

  const reset = (fn: () => void) => {
    fn();
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Produits"
        description="Le stock d’un produit évolue uniquement par des mouvements."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                downloadCsv(
                  `/exports/products.csv?${new URLSearchParams([...params].filter(([k]) => !['page', 'limit', 'stock'].includes(k)))}`,
                ).catch((e) => toast.error(errorMessage(e)))
              }
            >
              <Download /> Exporter CSV
            </Button>
            <Button onClick={() => setCreating(true)}>
              <Plus /> Nouveau produit
            </Button>
          </>
        }
      />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          aria-label="Rechercher"
          placeholder="Rechercher par nom ou SKU"
          value={q}
          onChange={(e) => reset(() => setQ(e.target.value))}
        />
        <Select
          aria-label="Statut"
          value={status}
          onChange={(e) => reset(() => setStatus(e.target.value as typeof status))}
        >
          <option value="ACTIVE">Produits actifs</option>
          <option value="ARCHIVED">Produits archivés</option>
          <option value="">Tous les statuts</option>
        </Select>
        <Select
          aria-label="Catégorie"
          value={categoryId}
          onChange={(e) => reset(() => setCategoryId(e.target.value))}
        >
          <option value="">Toutes les catégories</option>
          {categories.data?.data.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Niveau de stock"
          value={stock}
          onChange={(e) => reset(() => setStock(e.target.value))}
        >
          <option value="">Tous les niveaux de stock</option>
          <option value="low">Stock faible</option>
          <option value="out">Rupture</option>
        </Select>
      </div>
      <ErrorBanner error={products.error} />
      <DataTable
        columns={columns}
        data={products.data?.data ?? []}
        loading={products.isLoading}
        empty="Aucun produit ne correspond à ces critères."
        onRowClick={(p) => navigate(`/produits/${p.id}`)}
      />
      <Pagination meta={products.data?.meta} onPage={setPage} />
      <ProductFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(p) => navigate(`/produits/${p.id}`)}
      />
    </>
  );
}
