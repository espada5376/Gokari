import { MOVEMENT_TYPES } from '@gokari/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Download, Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ErrorBanner, PageHeader, Pagination } from '../components/common';
import { MovementDialog } from '../components/MovementDialog';
import { Button } from '../components/ui/button';
import { Field, Input, Select } from '../components/ui/input';
import { api, downloadCsv, errorMessage } from '../lib/api';
import { MOVEMENT_LABELS } from '../lib/labels';
import type { Movement } from '../lib/types';
import { MovementsTable } from './MovementsTable';

export function MovementsPage() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [open, setOpen] = useState(false);

  const filters = new URLSearchParams();
  if (type) filters.set('type', type);
  if (from) filters.set('from', from);
  if (to) filters.set('to', to);
  const params = new URLSearchParams(filters);
  params.set('page', String(page));
  params.set('limit', '20');

  const movements = useQuery({
    queryKey: ['movements', params.toString()],
    queryFn: ({ signal }) => api.list<Movement>(`/movements?${params}`, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader
        title="Mouvements de stock"
        description="Historique immuable : une erreur se corrige par un nouveau mouvement, jamais par modification."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                downloadCsv(`/exports/movements.csv?${filters}`).catch((e) =>
                  toast.error(errorMessage(e)),
                )
              }
            >
              <Download /> Exporter CSV
            </Button>
            <Button onClick={() => setOpen(true)}>
              <Plus /> Nouveau mouvement
            </Button>
          </>
        }
      />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field id="f-type" label="Type">
          <Select
            id="f-type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tous les types</option>
            {MOVEMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {MOVEMENT_LABELS[t]}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="f-from" label="Du">
          <Input
            id="f-from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field id="f-to" label="Au">
          <Input
            id="f-to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
        </Field>
      </div>
      <ErrorBanner error={movements.error} />
      <MovementsTable data={movements.data?.data ?? []} loading={movements.isLoading} />
      <Pagination meta={movements.data?.meta} onPage={setPage} />
      <MovementDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
