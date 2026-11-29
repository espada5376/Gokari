import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../auth/AuthContext';
import { ErrorBanner } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';
import { ApiError, api } from '../lib/api';
import type { SessionInfo } from '../lib/types';

/** Formulaire de changement de mot de passe (obligatoire après un mot de passe temporaire). */
export function PasswordForm({ onDone }: { onDone: (session: SessionInfo) => void }) {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fieldError = (field: string) =>
    error instanceof ApiError ? error.details.find((d) => d.field === field)?.message : undefined;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (newPassword !== confirm) {
      setError(
        new ApiError(
          400,
          'VALIDATION_ERROR',
          'Les deux nouveaux mots de passe ne correspondent pas.',
        ),
      );
      return;
    }
    setPending(true);
    setError(null);
    try {
      onDone(
        await api.post<SessionInfo>('/auth/password/change', { currentPassword, newPassword }),
      );
      toast.success('Mot de passe modifié.');
      setCurrent('');
      setNew('');
      setConfirm('');
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <ErrorBanner error={error} />
      <Field
        id="current-password"
        label="Mot de passe actuel"
        error={fieldError('currentPassword')}
      >
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrent(e.target.value)}
          required
        />
      </Field>
      <Field
        id="new-password"
        label="Nouveau mot de passe"
        error={fieldError('newPassword')}
        hint="12 caractères minimum. Une phrase de passe (avec espaces) est recommandée."
      >
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNew(e.target.value)}
          required
          minLength={12}
        />
      </Field>
      <Field id="confirm-password" label="Confirmer le nouveau mot de passe">
        <Input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </Field>
      <Button type="submit" loading={pending}>
        Enregistrer le mot de passe
      </Button>
    </form>
  );
}

export function ChangePasswordPage() {
  const { setSession, logout } = useAuth();
  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4 py-6">
        <h1 className="text-lg font-semibold">Choisissez votre mot de passe</h1>
        <p className="text-sm text-slate-600">
          Votre mot de passe temporaire doit être remplacé avant d’accéder à GOKARI.
        </p>
        <PasswordForm onDone={setSession} />
        <Button variant="link" className="px-0" onClick={() => void logout()}>
          Se déconnecter
        </Button>
      </CardContent>
    </Card>
  );
}
