import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@gokari/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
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
    <div className="mx-auto w-full max-w-md">
      <div className="mb-7 flex flex-col items-center text-center">
        <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold tracking-tight text-white shadow-lg shadow-brand-600/20">
          G
        </div>
        <p className="text-2xl font-bold tracking-tight text-brand-700">GOKARI</p>
        <p className="mt-1 max-w-xs text-sm leading-6 text-slate-600">
          {company.data?.companyName || 'Gestion professionnelle des stocks'}
        </p>
      </div>
      <Card className="overflow-hidden rounded-2xl border-slate-200">
        <CardContent className="space-y-6 px-6 py-7 sm:px-8 sm:py-8">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Bienvenue</h1>
            <p className="mt-1 text-sm text-slate-600">Connectez-vous à votre espace de gestion.</p>
          </div>
          {session?.sessionExpired ? (
            <p
              role="status"
              className="rounded-lg bg-amber-50 px-3 py-2.5 text-sm leading-5 text-amber-900"
            >
              Votre session a expiré. Reconnectez-vous ; toute opération non confirmée n’a pas été
              enregistrée.
            </p>
          ) : null}
          {company.data && !company.data.initialized ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-sm leading-5 text-amber-900">
              Installation non initialisée : exécutez la procédure d’initialisation de l’ADMIN.
            </p>
          ) : null}
          <ErrorBanner error={error} />
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            <Field
              id="username"
              label="Nom d’utilisateur"
              error={form.formState.errors.username?.message}
            >
              <div className="relative">
                <UserRound
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="username"
                  autoComplete="username"
                  autoFocus
                  placeholder="Votre nom d’utilisateur"
                  className="h-12 rounded-xl pl-11"
                  {...form.register('username')}
                  aria-invalid={!!form.formState.errors.username}
                />
              </div>
            </Field>
            <Field
              id="password"
              label="Mot de passe"
              error={form.formState.errors.password?.message}
            >
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  className="h-12 rounded-xl pl-11"
                  {...form.register('password')}
                  aria-invalid={!!form.formState.errors.password}
                />
              </div>
            </Field>
            <Button
              type="submit"
              className="h-12 w-full rounded-xl text-[15px]"
              loading={form.formState.isSubmitting}
            >
              Se connecter
            </Button>
          </form>
        </CardContent>
      </Card>
      <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck aria-hidden="true" className="size-4 text-brand-600" />
        Accès sécurisé à votre espace professionnel
      </p>
    </div>
  );
}
