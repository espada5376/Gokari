import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@gokari/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowRight, LockKeyhole, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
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
    <div className="mx-auto grid w-full max-w-6xl items-center gap-8 py-4 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-16">
      <section className="relative mx-auto w-full max-w-xl lg:mx-0">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-600 text-xl font-bold tracking-tight text-white shadow-lg shadow-brand-600/20">
            G
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight text-brand-700">GOKARI</p>
            <p className="text-xs font-medium text-slate-500">
              {company.data?.companyName || 'Gestion de stock sans prise de tête'}
            </p>
          </div>
        </div>
        <div className="max-w-lg">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Votre stock est entre de bonnes mains
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Moins de bazar,
            <br />
            <span className="text-brand-600">
              plus de{' '}
              <span className="relative inline-block after:absolute after:inset-x-0 after:bottom-1 after:-z-10 after:h-3 after:rounded-full after:bg-amber-200">
                bonnes idées.
              </span>
            </span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
            {company.data?.companyName
              ? `Retrouvez le fil de vos stocks chez ${company.data.companyName}.`
              : 'Gardez le fil de vos produits, de vos mouvements et de vos petites victoires.'}
          </p>
        </div>

        <div className="relative mx-auto mt-8 max-w-md sm:mt-10 lg:mx-0">
          <div className="absolute -left-2 top-7 size-14 rounded-full bg-amber-200/80 blur-[1px]" />
          <div className="absolute -right-1 bottom-8 size-20 rounded-full bg-rose-200/70 blur-[1px]" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-brand-100 via-white to-amber-50 p-4 shadow-surface sm:p-6">
            <svg
              viewBox="0 0 440 280"
              role="img"
              aria-label="Illustration de boîtes de stock bien organisées"
              className="h-auto w-full"
            >
              <ellipse cx="220" cy="248" rx="162" ry="15" fill="#d9e8e1" />
              <path d="M92 106 164 69l71 37-71 38z" fill="#f3bd67" />
              <path d="M92 106v89l72 38v-89z" fill="#dc9542" />
              <path d="M164 144v89l71-38v-89z" fill="#c77d33" />
              <path d="m164 69 71 37-71 38-72-38z" fill="#ffd58d" />
              <path d="m164 144 25-13v51l-25 13z" fill="#f8e9c9" />
              <path d="m235 96 60-31 60 31-60 32z" fill="#86c8a9" />
              <path d="M235 96v75l60 32v-75z" fill="#4a9d77" />
              <path d="m295 128 60-32v75l-60 32z" fill="#367e61" />
              <path d="m295 65 60 31-60 32-60-32z" fill="#a8dfc3" />
              <path d="m263 111 32-17 32 17-32 17z" fill="#f4f9f6" />
              <path d="m295 94v34" stroke="#d4e9dc" strokeWidth="3" />
              <path d="M154 69c5-22 20-30 36-25-3 15-14 25-36 25Z" fill="#74ad7f" />
              <path d="M162 70c-2-18-13-25-27-23 3 14 12 22 27 23Z" fill="#91c590" />
              <path
                d="M158 71c-1-12 3-22 11-31"
                fill="none"
                stroke="#4b8b68"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="364" cy="67" r="22" fill="#f6c6bd" />
              <path
                d="m355 68 6 6 12-14"
                fill="none"
                stroke="#a54742"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="m80 68 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#f2bc50" />
              <path d="m373 200 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#e99d94" />
              <circle cx="106" cy="73" r="4" fill="#6ba77d" />
              <circle cx="378" cy="112" r="4" fill="#e4a948" />
            </svg>
          </div>
          <div className="absolute -bottom-3 left-5 flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-3.5 py-2.5 shadow-control">
            <span className="flex size-8 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <ShieldCheck aria-hidden="true" className="size-[18px]" />
            </span>
            <span className="text-xs font-semibold text-slate-700">Tout est sous contrôle !</span>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-md lg:mx-0">
        <Card className="overflow-hidden rounded-3xl border-white/80 shadow-raised">
          <CardContent className="space-y-6 px-6 py-7 sm:px-8 sm:py-8">
            <div>
              <p className="mb-2 text-sm font-semibold text-brand-600">Content de vous revoir 👋</p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">On se connecte ?</h2>
              <p className="mt-1 text-sm text-slate-600">Votre espace vous attend.</p>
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
                <ArrowRight aria-hidden="true" className="ml-1 size-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck aria-hidden="true" className="size-4 text-brand-600" />
          Accès sécurisé à votre espace professionnel
        </p>
      </div>
    </div>
  );
}
