import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useIsAdmin } from '../auth/AuthContext';
import { ConfirmDialog, ErrorBanner, PageHeader, Pagination } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field, Input, Textarea } from '../components/ui/input';
import { DataTable } from '../components/ui/table';
import { ApiError, api } from '../lib/api';
import type { Category } from '../lib/types';

function CategoryDialog({
  open,
  onOpenChange,
  category,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  category?: Category;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  useEffect(() => {
    if (open) {
      setName(category?.name ?? '');
      setDescription(category?.description ?? '');
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, category]);
  const mutation = useMutation({
    mutationFn: () =>
      category
        ? api.patch(`/categories/${category.id}`, { name, description })
        : api.post('/categories', { name, description }),
    onSuccess: () => {
      toast.success(category ? 'Catégorie modifiée.' : 'Catégorie créée.');
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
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
      title={category ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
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
        <Field id="c-name" label="Nom" error={err('name')}>
          <Input
            id="c-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={100}
          />
        </Field>
        <Field id="c-desc" label="Description (facultative)" error={err('description')}>
          <Textarea
            id="c-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
          />
        </Field>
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

export function CategoriesPage() {
  const isAdmin = useIsAdmin();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const list = useQuery({
    queryKey: ['categories', page],
    queryFn: ({ signal }) => api.list<Category>(`/categories?page=${page}&limit=20`, signal),
    placeholderData: keepPreviousData,
  });

  const toggle = async (c: Category) => {
    try {
      await api.post(`/categories/${c.id}/${c.status === 'ACTIVE' ? 'disable' : 'enable'}`);
      toast.success(c.status === 'ACTIVE' ? 'Catégorie désactivée.' : 'Catégorie réactivée.');
      void queryClient.invalidateQueries({ queryKey: ['categories'] });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const columns: ColumnDef<Category>[] = [
    { header: 'Nom', cell: ({ row }) => <span className="font-medium">{row.original.name}</span> },
    {
      header: 'Description',
      cell: ({ row }) => <span className="text-slate-600">{row.original.description ?? '—'}</span>,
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
            cell: ({ row }) => (
              <div className="flex flex-wrap gap-1">
                <Button size="sm" variant="outline" onClick={() => setEditing(row.original)}>
                  Modifier
                </Button>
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
            ),
          } satisfies ColumnDef<Category>,
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Catégories"
        description="Une catégorie désactivée reste associée à ses produits mais ne peut plus être choisie."
        actions={
          isAdmin ? (
            <Button onClick={() => setEditing('new')}>
              <Plus /> Nouvelle catégorie
            </Button>
          ) : undefined
        }
      />
      <ErrorBanner error={list.error} />
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        loading={list.isLoading}
        empty="Aucune catégorie."
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
      <CategoryDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        category={editing === 'new' ? undefined : (editing ?? undefined)}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Supprimer définitivement cette catégorie ?"
        destructive
        message="Possible uniquement si elle n’a jamais été associée à un produit. Cette opération est irréversible."
        confirmLabel="Supprimer"
        onConfirm={async () => {
          await api.delete(`/categories/${deleting!.id}`);
          toast.success('Catégorie supprimée.');
          void queryClient.invalidateQueries({ queryKey: ['categories'] });
        }}
      />
    </>
  );
}
