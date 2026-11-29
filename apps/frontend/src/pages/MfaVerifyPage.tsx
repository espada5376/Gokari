import { useState, type FormEvent } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ErrorBanner } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';
import { api } from '../lib/api';
import type { SessionInfo } from '../lib/types';

export function MfaVerifyPage() {
  const { setSession, logout } = useAuth();
  const [useRecovery, setUseRecovery] = useState(false);
  const [value, setValue] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const body = useRecovery ? { recoveryCode: value } : { code: value.replace(/\s/g, '') };
      setSession(await api.post<SessionInfo>('/auth/mfa/verify', body));
    } catch (e) {
      setError(e);
      setValue('');
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="space-y-4 py-6">
        <h1 className="text-lg font-semibold">Vérification en deux étapes</h1>
        <p className="text-sm text-slate-600">
          {useRecovery
            ? 'Saisissez l’un de vos codes de récupération. Chaque code ne fonctionne qu’une fois.'
            : 'Saisissez le code à 6 chiffres affiché par votre application d’authentification.'}
        </p>
        <ErrorBanner error={error} />
        <form onSubmit={submit} className="space-y-4">
          <Field id="mfa-code" label={useRecovery ? 'Code de récupération' : 'Code TOTP'}>
            <Input
              id="mfa-code"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              inputMode={useRecovery ? 'text' : 'numeric'}
              autoComplete="one-time-code"
              autoFocus
              required
            />
          </Field>
          <Button type="submit" className="w-full" loading={pending}>
            Valider
          </Button>
        </form>
        <div className="flex justify-between text-sm">
          <Button
            variant="link"
            className="px-0"
            onClick={() => {
              setUseRecovery(!useRecovery);
              setValue('');
            }}
          >
            {useRecovery ? 'Utiliser un code TOTP' : 'Utiliser un code de récupération'}
          </Button>
          <Button variant="link" className="px-0" onClick={() => void logout()}>
            Annuler
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
