import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { useState } from 'react';
import { ErrorBanner, PageHeader, Pagination } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Field, Input, Select } from '../components/ui/input';
import { DataTable } from '../components/ui/table';
import { api } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { AuditEvent } from '../lib/types';

export function AuditPage() {
  const fmt = useFormatters();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [result, setResult] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const params = new URLSearchParams({ page: String(page), limit: '25' });
  if (action.trim()) params.set('action', action.trim().toUpperCase());
  if (result) params.set('result', result);
  if (from) params.set('from', from);
  if (to) params.set('to', to);

  const list = useQuery({
    queryKey: ['audit', params.toString()],
    queryFn: ({ signal }) => api.list<AuditEvent>(`/audit?${params}`, signal),
    placeholderData: keepPreviousData,
  });

  const columns: ColumnDef<AuditEvent>[] = [
    {
      header: 'Date',
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{fmt.dateTime(row.original.occurredAt)}</span>
      ),
    },
    {
      header: 'Acteur',
      cell: ({ row }) =>
        row.original.actorLabel ?? (row.original.actorType === 'ANONYMOUS' ? 'Anonyme' : 'Système'),
    },
    {
      header: 'Opération',
      cell: ({ row }) => <code className="text-xs">{row.original.action}</code>,
    },
    {
      header: 'Ressource',
      cell: ({ row }) => (
        <span className="text-xs">
          {row.original.resourceType}
          {row.original.resourceId ? ` · ${row.original.resourceId.slice(0, 8)}` : ''}
        </span>
      ),
    },
    {
      header: 'Résultat',
      cell: ({ row }) =>
        row.original.result === 'SUCCESS' ? (
          <Badge tone="success">Succès</Badge>
        ) : row.original.result === 'REFUSED' ? (
          <Badge tone="warning">Refus</Badge>
        ) : (
          <Badge tone="danger">Échec</Badge>
        ),
    },
    {
      header: 'Détails',
      cell: ({ row }) => (
        <details className="max-w-xs text-xs">
          <summary className="cursor-pointer text-slate-600">Afficher</summary>
          <pre className="mt-1 whitespace-pre-wrap break-all rounded bg-slate-50 p-2">
            {JSON.stringify(row.original.details, null, 2)}
          </pre>
          {row.original.correlationId ? (
            <p className="mt-1 text-slate-500">Corrélation : {row.original.correlationId}</p>
          ) : null}
        </details>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Journal d’audit"
        description="Journal append-only : aucun événement ne peut être modifié ni supprimé."
      />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
        <Field id="a-action" label="Opération">
          <Input
            id="a-action"
            placeholder="ex. LOGIN_FAILED"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field id="a-result" label="Résultat">
          <Select
            id="a-result"
            value={result}
            onChange={(e) => {
              setResult(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tous</option>
            <option value="SUCCESS">Succès</option>
            <option value="REFUSED">Refus</option>
            <option value="FAILURE">Échec</option>
          </Select>
        </Field>
        <Field id="a-from" label="Du">
          <Input
            id="a-from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field id="a-to" label="Au">
          <Input
            id="a-to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
        </Field>
      </div>
      <ErrorBanner error={list.error} />
      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        loading={list.isLoading}
        empty="Aucun événement."
      />
      <Pagination meta={list.data?.meta} onPage={setPage} />
    </>
  );
}
