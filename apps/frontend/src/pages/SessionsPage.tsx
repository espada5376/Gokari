import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { toast } from 'sonner';
import { useIsAdmin } from '../auth/AuthContext';
import { ErrorBanner, PageHeader } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { DataTable } from '../components/ui/table';
import { api } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { SessionRow } from '../lib/types';

function useColumns(path: string, withUser: boolean, queryKey: string[]): ColumnDef<SessionRow>[] {
  const fmt = useFormatters();
  const queryClient = useQueryClient();
  return [
    ...(withUser
      ? [
          {
            header: 'Utilisateur',
            cell: ({ row }) => `${row.original.fullName} (${row.original.username})`,
          } satisfies ColumnDef<SessionRow>,
        ]
      : []),
    { header: 'Connexion', cell: ({ row }) => fmt.dateTime(row.original.createdAt) },
    { header: 'Dernière activité', cell: ({ row }) => fmt.dateTime(row.original.lastActivityAt) },
    { header: 'Adresse IP', cell: ({ row }) => row.original.ip ?? '—' },
    {
      header: 'Navigateur',
      cell: ({ row }) => (
        <span className="line-clamp-2 text-xs text-slate-600">{row.original.userAgent ?? '—'}</span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        row.original.current ? (
          <Badge tone="info">Session actuelle</Badge>
        ) : (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                await api.delete(`${path}/${row.original.id}`);
                toast.success('Session révoquée.');
                void queryClient.invalidateQueries({ queryKey });
              } catch (e) {
                toast.error((e as Error).message);
              }
            }}
          >
            Révoquer
          </Button>
        ),
    },
  ];
}

export function SessionsPage() {
  const isAdmin = useIsAdmin();
  const mine = useQuery({
    queryKey: ['sessions', 'me'],
    queryFn: ({ signal }) => api.get<SessionRow[]>('/sessions/me', signal),
  });
  const managers = useQuery({
    queryKey: ['sessions', 'managers'],
    queryFn: ({ signal }) => api.get<SessionRow[]>('/sessions', signal),
    enabled: isAdmin,
  });
  const myColumns = useColumns('/sessions/me', false, ['sessions', 'me']);
  const managerColumns = useColumns('/sessions', true, ['sessions', 'managers']);

  return (
    <>
      <PageHeader
        title="Sessions actives"
        description="Révoquez toute session que vous ne reconnaissez pas."
      />
      <ErrorBanner error={mine.error ?? managers.error} />
      <Card>
        <CardHeader>
          <CardTitle>Mes sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={myColumns} data={mine.data ?? []} loading={mine.isLoading} />
        </CardContent>
      </Card>
      {isAdmin ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Sessions des gestionnaires</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={managerColumns}
              data={managers.data ?? []}
              loading={managers.isLoading}
              empty="Aucune session active."
            />
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}
