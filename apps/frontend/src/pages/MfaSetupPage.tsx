import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../auth/AuthContext';
import { ErrorBanner, OneTimeSecret } from '../components/common';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Field, Input } from '../components/ui/input';
import { api } from '../lib/api';
import type { SessionInfo } from '../lib/types';

interface Setup {
  secret: string;
  otpauthUri: string;
  qrCodeDataUrl: string;
}

/**
 * Configuration TOTP (3.5.2) : secret + QR code, vérification d'un premier code,
 * puis affichage unique des 10 codes de récupération.
 */
export function MfaSetupFlow({ onFinished }: { onFinished: (session: SessionInfo) => void }) {
  const [setup, setSetup] = useState<Setup | null>(null);
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState<{ list: string[]; session: SessionInfo } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  async function start() {
    setPending(true);
    setError(null);
    try {
      setSetup(await api.post<Setup>('/auth/mfa/setup/start'));
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  async function confirm(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const result = await api.post<{ recoveryCodes: string[]; session: SessionInfo }>(
        '/auth/mfa/setup/confirm',
        {
          code: code.replace(/\s/g, ''),
        },
      );
      setCodes({ list: result.recoveryCodes, session: result.session });
    } catch (e) {
      setError(e);
      setCode('');
    } finally {
      setPending(false);
    }
  }

  if (codes) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-700">
          MFA activé. Conservez ces <strong>10 codes de récupération</strong> en lieu sûr : ils ne
          seront plus jamais affichés et chacun ne sert qu’une fois.
        </p>
        <OneTimeSecret label="Codes de récupération" value={codes.list.join('\n')} />
        <ul className="grid grid-cols-1 gap-1 font-mono text-sm sm:grid-cols-2">
          {codes.list.map((c) => (
            <li key={c} className="rounded bg-slate-100 px-2 py-1">
              {c}
            </li>
          ))}
        </ul>
        <Button
          onClick={() => {
            toast.success('Authentification à deux facteurs activée.');
            onFinished(codes.session);
          }}
        >
          J’ai conservé mes codes
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ErrorBanner error={error} />
      {!setup ? (
        <Button onClick={start} loading={pending}>
          Commencer la configuration
        </Button>
      ) : (
        <form onSubmit={confirm} className="space-y-4">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>
              Scannez ce QR code avec Google Authenticator, Aegis ou une application compatible.
            </li>
            <li>Saisissez ensuite le code à 6 chiffres affiché.</li>
          </ol>
          <img
            src={setup.qrCodeDataUrl}
            alt="QR code de configuration de l’authentification à deux facteurs"
            className="mx-auto size-48"
          />
          <p className="text-xs text-slate-500">
            Saisie manuelle : <code className="break-all font-mono">{setup.secret}</code>
          </p>
          <Field id="setup-code" label="Code à 6 chiffres">
            <Input
              id="setup-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              inputMode="numeric"
              autoComplete="one-time-code"
              required
            />
          </Field>
          <Button type="submit" loading={pending}>
            Activer le MFA
          </Button>
        </form>
      )}
    </div>
  );
}

export function MfaSetupPage({ mandatory }: { mandatory?: boolean }) {
  const { setSession, logout } = useAuth();
  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4 py-6">
        <h1 className="text-lg font-semibold">Authentification à deux facteurs</h1>
        {mandatory ? (
          <p className="text-sm text-slate-600">
            Le MFA est obligatoire pour le compte administrateur.
          </p>
        ) : null}
        <MfaSetupFlow onFinished={setSession} />
        <Button variant="link" className="px-0" onClick={() => void logout()}>
          Se déconnecter
        </Button>
      </CardContent>
    </Card>
  );
}
