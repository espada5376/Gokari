import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../auth/AuthContext';
import { ErrorBanner, OneTimeSecret, PageHeader } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';
import { ApiError, api } from '../lib/api';
import type { UserAccount } from '../lib/types';
import { PasswordForm } from './ChangePasswordPage';
import { MfaSetupFlow } from './MfaSetupPage';

function ProfileForm({ profile, isAdmin }: { profile: UserAccount; isAdmin: boolean }) {
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    currentPassword: '',
    totpCode: '',
  });
  useEffect(() => {
    setForm({
      fullName: profile.fullName,
      email: profile.email ?? '',
      phone: profile.phone ?? '',
      currentPassword: '',
      totpCode: '',
    });
  }, [profile]);
  const contactChanged =
    form.email !== (profile.email ?? '') || form.phone !== (profile.phone ?? '');

  const mutation = useMutation({
    mutationFn: () =>
      api.patch<UserAccount>('/me/profile', {
        fullName: form.fullName,
        ...(contactChanged
          ? {
              email: form.email,
              phone: form.phone,
              currentPassword: form.currentPassword,
              ...(isAdmin ? { totpCode: form.totpCode } : {}),
            }
          : {}),
      }),
    onSuccess: () => {
      toast.success('Profil mis à jour.');
      void queryClient.invalidateQueries({ queryKey: ['me', 'profile'] });
      void refresh();
    },
  });
  const err = (f: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === f)?.message
      : undefined;

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        mutation.mutate();
      }}
      className="space-y-4"
      noValidate
    >
      <ErrorBanner error={mutation.error} />
      <Field id="pr-username" label="Username" hint="Le username est immuable.">
        <Input id="pr-username" value={profile.username} disabled />
      </Field>
      <Field id="pr-fullname" label="Nom complet" error={err('fullName')}>
        <Input
          id="pr-fullname"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
        />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="pr-email" label="E-mail" error={err('email')}>
          <Input
            id="pr-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field id="pr-phone" label="Téléphone" error={err('phone')}>
          <Input
            id="pr-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </Field>
      </div>
      {contactChanged ? (
        <div className="grid grid-cols-1 gap-4 rounded-md bg-slate-50 p-3 sm:grid-cols-2">
          <Field
            id="pr-password"
            label="Mot de passe actuel (requis)"
            error={err('currentPassword')}
          >
            <Input
              id="pr-password"
              type="password"
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            />
          </Field>
          {isAdmin ? (
            <Field id="pr-totp" label="Code TOTP (requis)" error={err('totpCode')}>
              <Input
                id="pr-totp"
                inputMode="numeric"
                value={form.totpCode}
                onChange={(e) => setForm({ ...form, totpCode: e.target.value })}
              />
            </Field>
          ) : null}
        </div>
      ) : null}
      <Button type="submit" loading={mutation.isPending}>
        Enregistrer
      </Button>
    </form>
  );
}

function RecoveryCodes() {
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState<string[] | null>(null);
  const mutation = useMutation({
    mutationFn: () =>
      api.post<{ recoveryCodes: string[] }>('/auth/mfa/recovery-codes/regenerate', { code }),
    onSuccess: (r) => {
      setCodes(r.recoveryCodes);
      setCode('');
    },
  });
  if (codes)
    return (
      <OneTimeSecret label="Nouveaux codes (les anciens sont invalidés)" value={codes.join('\n')} />
    );
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        mutation.mutate();
      }}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <Field id="rc-code" label="Code TOTP actuel">
          <Input
            id="rc-code"
            inputMode="numeric"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </Field>
      </div>
      <Button type="submit" variant="outline" loading={mutation.isPending}>
        Régénérer les codes de récupération
      </Button>
      <ErrorBanner error={mutation.error} />
    </form>
  );
}

export function ProfilePage() {
  const { session, setSession } = useAuth();
  const isAdmin = session?.user?.role === 'ADMIN';
  const profile = useQuery({
    queryKey: ['me', 'profile'],
    queryFn: ({ signal }) => api.get<UserAccount>('/me/profile', signal),
  });
  return (
    <>
      <PageHeader title="Mon profil" />
      <ErrorBanner error={profile.error} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Informations</CardTitle>
          </CardHeader>
          <CardContent>
            {profile.data ? <ProfileForm profile={profile.data} isAdmin={isAdmin} /> : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Mot de passe</CardTitle>
          </CardHeader>
          <CardContent>
            <PasswordForm onDone={setSession} />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Authentification à deux facteurs (TOTP)</CardTitle>
          </CardHeader>
          <CardContent>
            {session?.user?.mfaEnabled ? (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">Le MFA est activé sur votre compte.</p>
                <RecoveryCodes />
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">
                  Facultatif pour les gestionnaires, recommandé pour protéger votre compte.
                </p>
                <MfaSetupFlow onFinished={setSession} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
