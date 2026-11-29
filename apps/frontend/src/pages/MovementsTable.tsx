import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '../components/ui/badge';
import { DataTable } from '../components/ui/table';
import { useFormatters } from '../lib/format';
import { MOVEMENT_LABELS } from '../lib/labels';
import type { Movement } from '../lib/types';

const TONES = { ENTRY: 'success', EXIT: 'warning', ADJUSTMENT: 'info' } as const;

/** Historique des mouvements : les informations affichées sont les snapshots enregistrés. */
export function MovementsTable({
  data,
  loading,
  showProduct = true,
}: {
  data: Movement[];
  loading?: boolean;
  showProduct?: boolean;
}) {
  const fmt = useFormatters();
  const columns: ColumnDef<Movement>[] = [
    {
      header: 'Date',
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{fmt.dateTime(row.original.createdAt)}</span>
      ),
    },
    ...(showProduct
      ? [
          {
            header: 'Produit',
            cell: ({ row }) => (
              <div>
                <p className="font-medium">{row.original.productName}</p>
                <p className="text-xs text-slate-500">{row.original.productSku}</p>
              </div>
            ),
          } satisfies ColumnDef<Movement>,
        ]
      : []),
    {
      header: 'Type',
      cell: ({ row }) => (
        <Badge tone={TONES[row.original.type]}>{MOVEMENT_LABELS[row.original.type]}</Badge>
      ),
    },
    {
      header: 'Variation',
      cell: ({ row }) => {
        const d = row.original.delta;
        return (
          <span
            className={`tabular-nums font-medium ${d.startsWith('-') ? 'text-amber-700' : 'text-emerald-700'}`}
          >
            {d.startsWith('-') ? '' : '+'}
            {fmt.quantity(d, row.original.unitSymbol)}
          </span>
        );
      },
    },
    {
      header: 'Stock avant → après',
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">
          {fmt.quantity(row.original.stockBefore)} → {fmt.quantity(row.original.stockAfter)}
        </span>
      ),
    },
    {
      header: 'Motif',
      cell: ({ row }) => <span className="text-slate-600">{row.original.reason ?? '—'}</span>,
    },
    { header: 'Auteur', cell: ({ row }) => row.original.author.fullName },
  ];
  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      empty="Aucun mouvement enregistré."
    />
  );
}
