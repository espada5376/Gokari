import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import { Link } from 'react-router';
import { ErrorBanner, PageHeader, Pagination } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { DataTable } from '../components/ui/table';
import { api } from '../lib/api';
import { useFormatters } from '../lib/format';
import { RESOLUTION_LABELS } from '../lib/labels';
import type { StockAlert } from '../lib/types';

export function AlertsPage() {
  const fmt = useFormatters();
  const [status, setStatus] = useState<'ACTIVE' | 'RESOLVED'>('ACTIVE');
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ['alerts', status, page],
    queryFn: ({ signal }) =>
      api.list<StockAlert>(`/alerts?status=${status}&page=${page}&limit=20`, signal),
    placeholderData: keepPreviousData,
  });

  const columns: ColumnDef<StockAlert>[] = [
    {
      header: 'Produit',
      cell: ({ row }) => (
        <div>
          {row.original.productId ? (
            <Link
              to={`/produits/${row.original.productId}`}
              className="font-medium hover:underline"
            >
              {row.original.productName}
            </Link>
          ) : (
            <span className="font-medium">{row.original.productName}</span>
          )}
          <p className="text-xs text-slate-500">{row.original.productSku}</p>
        </div>
      ),
    },
    {
      header: 'Quantité constatée',
      cell: ({ row }) => fmt.quantity(row.original.quantityAtDetection, row.original.unitSymbol),
    },
    {
      header: 'Seuil',
      cell: ({ row }) => fmt.quantity(row.original.thresholdAtDetection, row.original.unitSymbol),
    },
    { header: 'Détectée le', cell: ({ row }) => fmt.dateTime(row.original.detectedAt) },
    status === 'ACTIVE'
      ? {
          header: 'Stock actuel',
          cell: ({ row }) => fmt.quantity(row.original.currentQuantity, row.original.unitSymbol),
        }
      : {
          header: 'Résolution',
          cell: ({ row }) => (
            <span>
              {fmt.dateTime(row.original.resolvedAt)}
              <span className="block text-xs text-slate-500">
                {RESOLUTION_LABELS[row.original.resolutionReason ?? ''] ?? ''}
              </span>
            </span>
          ),
        },
    {
      header: 'Statut',
      cell: ({ row }) =>
        row.original.status === 'ACTIVE' ? (
          <Badge tone="warning">Active</Badge>
        ) : (
          <Badge>Résolue</Badge>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Alertes de stock"
        description="Générées et résolues automatiquement lorsque le stock atteint ou dépasse le seuil minimal."
        actions={
          <div className="flex rounded-md border border-slate-300 p-0.5" role="tablist">
            {(['ACTIVE', 'RESOLVED'] as const).map((s) => (
              <Button
                key={s}
                role="tab"
                aria-selected={status === s}
                size="sm"
                variant={status === s ? 'default' : 'ghost'}
                onClick={() => {
                  setStatus(s);
                  setPage(1);
                }}
              >
                {s === 'ACTIVE' ? 'Actives' : 'Historique'}
              </Button>
            ))}
          </div>
        }
      />
      <ErrorBanner error={list.error} />
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        loading={list.isLoading}
        empty={status === 'ACTIVE' ? 'Aucune alerte active.' : 'Aucune alerte résolue.'}
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}
