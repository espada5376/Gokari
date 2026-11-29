import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@gokari/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { useAuth } from '../auth/AuthContext';
import { ErrorBanner } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';
import { api } from '../lib/api';
import type { SessionInfo } from '../lib/types';

type Form = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { session, setSession } = useAuth();
  const [error, setError] = useState<unknown>(null);
  const company = useQuery({
    queryKey: ['settings', 'public'],
    queryFn: () =>
      api.get<{ companyName: string | null; initialized: boolean }>('/settings/public'),
  });
  const form = useForm<Form>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      setSession(await api.post<SessionInfo>('/auth/login', values));
    } catch (e) {
      setError(e);
      form.resetField('password');
    }
  });

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 text-center">
        <p className="text-2xl font-bold tracking-tight text-brand-700">GOKARI</p>
        <p className="mt-1 text-sm text-slate-600">
          {company.data?.companyName ?? 'Gestion professionnelle des stocks'}
        </p>
      </div>
      <Card>
        <CardContent className="space-y-4 py-6">
          <h1 className="text-lg font-semibold">Connexion</h1>
          {session?.sessionExpired ? (
            <p role="status" className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Votre session a expiré. Reconnectez-vous ; toute opération non confirmée n’a pas été
              enregistrée.
            </p>
          ) : null}
          {company.data && !company.data.initialized ? (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Installation non initialisée : exécutez la procédure d’initialisation de l’ADMIN.
            </p>
          ) : null}
          <ErrorBanner error={error} />
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <Field id="username" label="Username" error={form.formState.errors.username?.message}>
              <Input
                id="username"
                autoComplete="username"
                autoFocus
                {...form.register('username')}
                aria-invalid={!!form.formState.errors.username}
              />
            </Field>
            <Field
              id="password"
              label="Mot de passe"
              error={form.formState.errors.password?.message}
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...form.register('password')}
                aria-invalid={!!form.formState.errors.password}
              />
            </Field>
            <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
              Se connecter
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
