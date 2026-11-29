import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useIsAdmin } from '../auth/AuthContext';
import { ConfirmDialog, ErrorBanner, PageHeader } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field, Input } from '../components/ui/input';
import { DataTable } from '../components/ui/table';
import { ApiError, api } from '../lib/api';
import type { Unit } from '../lib/types';

function UnitDialog({
  open,
  onOpenChange,
  unit,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  unit?: Unit;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  useEffect(() => {
    if (open) {
      setName(unit?.name ?? '');
      setSymbol(unit?.symbol ?? '');
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, unit]);
  const mutation = useMutation({
    mutationFn: () =>
      unit
        ? api.patch(`/units/${unit.id}`, { name, symbol })
        : api.post('/units', { name, symbol }),
    onSuccess: () => {
      toast.success(unit ? 'Unité modifiée.' : 'Unité créée.');
      void queryClient.invalidateQueries({ queryKey: ['units'] });
      onOpenChange(false);
    },
  });
  const err = (f: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === f)?.message
      : undefined;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={unit ? 'Modifier l’unité' : 'Nouvelle unité personnalisée'}
    >
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-4"
        noValidate
      >
        <ErrorBanner error={mutation.error} />
        <Field id="u-name" label="Nom" error={err('name')}>
          <Input
            id="u-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={50}
          />
        </Field>
        <Field
          id="u-symbol"
          label="Symbole"
          error={err('symbol')}
          hint="1 à 10 caractères, unique sans distinction de casse."
        >
          <Input
            id="u-symbol"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            required
            maxLength={10}
          />
        </Field>
        <p className="text-xs text-slate-500">
          Aucune conversion automatique entre unités n’est effectuée.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function UnitsPage() {
  const isAdmin = useIsAdmin();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Unit | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Unit | null>(null);
  const list = useQuery({
    queryKey: ['units', 'all'],
    queryFn: ({ signal }) => api.get<Unit[]>('/units', signal),
  });

  const toggle = async (u: Unit) => {
    try {
      await api.post(`/units/${u.id}/${u.status === 'ACTIVE' ? 'disable' : 'enable'}`);
      toast.success(u.status === 'ACTIVE' ? 'Unité désactivée.' : 'Unité réactivée.');
      void queryClient.invalidateQueries({ queryKey: ['units'] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const columns: ColumnDef<Unit>[] = [
    { header: 'Nom', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    { header: 'Symbole', cell: ({ row }) => <code>{row.original.symbol}</code> },
    {
      header: 'Type',
      cell: ({ row }) =>
        row.original.type === 'PREDEFINED' ? (
          <Badge tone="info">Prédéfinie</Badge>
        ) : (
          <Badge>Personnalisée</Badge>
        ),
    },
    { header: 'Produits', cell: ({ row }) => row.original.productCount ?? 0 },
    {
      header: 'Statut',
      cell: ({ row }) =>
        row.original.status === 'ACTIVE' ? (
          <Badge tone="success">Active</Badge>
        ) : (
          <Badge>Désactivée</Badge>
        ),
    },
    ...(isAdmin
      ? [
          {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) =>
              row.original.type === 'CUSTOM' ? (
                <div className="flex flex-wrap gap-1">
                  {row.original.productCount === 0 ? (
                    <Button size="sm" variant="outline" onClick={() => setEditing(row.original)}>
                      Modifier
                    </Button>
                  ) : null}
                  <Button size="sm" variant="outline" onClick={() => void toggle(row.original)}>
                    {row.original.status === 'ACTIVE' ? 'Désactiver' : 'Réactiver'}
                  </Button>
                  {row.original.productCount === 0 ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-700"
                      onClick={() => setDeleting(row.original)}
                    >
                      Supprimer
                    </Button>
                  ) : null}
                </div>
              ) : (
                <span className="text-xs text-slate-500">Protégée</span>
              ),
          } satisfies ColumnDef<Unit>,
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Unités de mesure"
        description="Les unités prédéfinies sont protégées. Une unité utilisée ne peut plus être modifiée."
        actions={
          isAdmin ? (
            <Button onClick={() => setEditing('new')}>
              <Plus /> Nouvelle unité
            </Button>
          ) : undefined
        }
      />
      <ErrorBanner error={list.error} />
      <DataTable columns={columns} data={list.data ?? []} loading={list.isLoading} />
      <UnitDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        unit={editing === 'new' ? undefined : (editing ?? undefined)}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer définitivement cette unité ?"
        destructive
        message="Possible uniquement si elle n’a jamais été associée à un produit. Cette opération est irréversible."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          await api.delete(`/units/${deleting!.id}`);
          toast.success('Unité supprimée.');
          void queryClient.invalidateQueries({ queryKey: ['units'] });
        }}
      />
    </>
  );
}
