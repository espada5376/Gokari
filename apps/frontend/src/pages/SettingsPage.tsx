import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ErrorBanner, PageHeader } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Field, Input, Select } from '../components/ui/input';
import { ApiError, api } from '../lib/api';
import { useSettings } from '../lib/format';
import type { Settings } from '../lib/types';

const TIMEZONES = [
  'Africa/Lome',
  'Africa/Abidjan',
  'Africa/Accra',
  'Africa/Lagos',
  'Africa/Dakar',
  'Africa/Ouagadougou',
  'Africa/Porto-Novo',
  'Africa/Niamey',
  'Africa/Bamako',
  'Europe/Paris',
  'Europe/Zurich',
  'UTC',
];

export function SettingsPage() {
  const queryClient = useQueryClient();
  const settings = useSettings();
  const [form, setForm] = useState({
    companyName: '',
    timezone: '',
    decimalSeparator: ',',
    thousandsSeparator: ' ',
  });
  useEffect(() => {
    if (settings.data) {
      setForm({
        companyName: settings.data.companyName,
        timezone: settings.data.timezone,
        decimalSeparator: settings.data.decimalSeparator,
        thousandsSeparator: settings.data.thousandsSeparator,
      });
    }
  }, [settings.data]);

  const mutation = useMutation({
    mutationFn: () =>
      api.patch<Settings>('/settings', { version: settings.data!.version, ...form }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['settings'], saved);
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Paramètres enregistrés.');
    },
    onError: (e) => {
      if (e instanceof ApiError && e.code === 'VERSION_CONFLICT') void settings.refetch();
    },
  });
  const err = (f: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === f)?.message
      : undefined;
  const timezones =
    settings.data && !TIMEZONES.includes(settings.data.timezone)
      ? [settings.data.timezone, ...TIMEZONES]
      : TIMEZONES;

  return (
    <>
      <PageHeader
        title="Paramètres de l’installation"
        description="Communs à toute l’installation. Les horodatages restent enregistrés en UTC."
      />
      <ErrorBanner error={settings.error} />
      <Card className="max-w-2xl">
        <CardContent>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              mutation.mutate();
            }}
            className="space-y-4"
            noValidate
          >
            <ErrorBanner error={mutation.error} />
            <Field id="s-company" label="Nom de l’entreprise" error={err('companyName')}>
              <Input
                id="s-company"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                maxLength={150}
              />
            </Field>
            <Field
              id="s-tz"
              label="Fuseau horaire"
              error={err('timezone')}
              hint="Utilisé pour les journées du tableau de bord, les filtres de période et les exports."
            >
              <Select
                id="s-tz"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field id="s-dec" label="Séparateur décimal">
                <Select
                  id="s-dec"
                  value={form.decimalSeparator}
                  onChange={(e) => setForm({ ...form, decimalSeparator: e.target.value })}
                >
                  <option value=",">Virgule (1 250,5)</option>
                  <option value=".">Point (1,250.5)</option>
                </Select>
              </Field>
              <Field id="s-thou" label="Séparateur des milliers" error={err('thousandsSeparator')}>
                <Select
                  id="s-thou"
                  value={form.thousandsSeparator}
                  onChange={(e) => setForm({ ...form, thousandsSeparator: e.target.value })}
                >
                  <option value=" ">Espace</option>
                  <option value=".">Point</option>
                  <option value=",">Virgule</option>
                  <option value="">Aucun</option>
                </Select>
              </Field>
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-md bg-slate-50 p-3 text-sm">
              <div>
                <dt className="text-slate-500">Devise (fixe)</dt>
                <dd className="font-medium">{settings.data?.currency}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Formats</dt>
                <dd className="font-medium">JJ/MM/AAAA · HH:mm (24 h)</dd>
              </div>
            </dl>
            <Button type="submit" loading={mutation.isPending} disabled={!settings.data}>
              Enregistrer
            </Button>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
