import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ConfirmDialog, ErrorBanner, OneTimeSecret, PageHeader } from '../components/common';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { Field, Input } from '../components/ui/input';
import { DataTable } from '../components/ui/table';
import { ApiError, api } from '../lib/api';
import { useFormatters } from '../lib/format';
import type { UserAccount } from '../lib/types';

interface TempPasswordResult {
  user: UserAccount;
  temporaryPassword: string;
  expiresAt: string;
  temporaryPasswordSavedLocally: boolean;
}

function TemporaryPasswordDialog({
  result,
  onClose,
}: {
  result: TempPasswordResult | null;
  onClose: () => void;
}) {
  const fmt = useFormatters();
  return (
    <Dialog
      open={result !== null}
      onOpenChange={(o) => !o && onClose()}
      title="Mot de passe temporaire"
    >
      {result ? (
        <div className="space-y-4 text-sm">
          <p>
            Transmettez ce mot de passe à <strong>{result.user.fullName}</strong> (
            {result.user.username}) par un canal sûr. Il ne sera{' '}
            <strong>plus jamais affiché</strong>, expire le {fmt.dateTime(result.expiresAt)} et ne
            fonctionne qu’une fois.
          </p>
          <OneTimeSecret label="Mot de passe temporaire" value={result.temporaryPassword} />
          {result.temporaryPasswordSavedLocally ? (
            <p className="text-xs text-amber-700">
              Conservé localement dans <code>.temporary-credentials.jsonl</code> à la racine du
              projet. Le fichier contient des mots de passe en clair et reste exclu de Git.
            </p>
          ) : null}
          <p className="text-xs text-slate-500">
            En cas de perte, générez-en un nouveau : l’ancien devient immédiatement invalide.
          </p>
          <div className="flex justify-end">
            <Button onClick={onClose}>J’ai transmis le mot de passe</Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

function CreateUserDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: (r: TempPasswordResult) => void;
}) {
  const [form, setForm] = useState({ fullName: '', username: '', email: '', phone: '' });
  const mutation = useMutation({
    mutationFn: () => api.post<TempPasswordResult>('/users', form),
    onSuccess: (r) => {
      setForm({ fullName: '', username: '', email: '', phone: '' });
      onOpenChange(false);
      onCreated(r);
    },
  });
  const err = (f: string) =>
    mutation.error instanceof ApiError
      ? mutation.error.details.find((d) => d.field === f)?.message
      : undefined;
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        mutation.reset();
        onOpenChange(o);
      }}
      title="Nouveau compte GESTIONNAIRE"
    >
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="space-y-4"
        noValidate
      >
        <ErrorBanner error={mutation.error} />
        <Field id="u-fullname" label="Nom complet" error={err('fullName')}>
          <Input
            id="u-fullname"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
          />
        </Field>
        <Field
          id="u-username"
          label="Username"
          error={err('username')}
          hint="3 à 30 caractères : lettres ASCII, chiffres, . _ -. Immuable."
        >
          <Input
            id="u-username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
            autoComplete="off"
          />
        </Field>
        <Field id="u-email" label="E-mail (facultatif)" error={err('email')}>
          <Input
            id="u-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field id="u-phone" label="Téléphone (facultatif)" error={err('phone')}>
          <Input
            id="u-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Créer le compte
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function UsersPage() {
  const fmt = useFormatters();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [temp, setTemp] = useState<TempPasswordResult | null>(null);
  const [action, setAction] = useState<{ type: 'disable' | 'reset'; user: UserAccount } | null>(
    null,
  );
  const users = useQuery({
    queryKey: ['users'],
    queryFn: ({ signal }) => api.get<UserAccount[]>('/users', signal),
  });
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['users'] });

  const columns: ColumnDef<UserAccount>[] = [
    {
      header: 'Utilisateur',
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.fullName}</p>
          <p className="text-xs text-slate-500">{row.original.username}</p>
        </div>
      ),
    },
    {
      header: 'Rôle',
      cell: ({ row }) =>
        row.original.role === 'ADMIN' ? (
          <Badge tone="info">ADMIN</Badge>
        ) : (
          <Badge>GESTIONNAIRE</Badge>
        ),
    },
    {
      header: 'Statut',
      cell: ({ row }) => (
        <div className="space-y-1">
          {row.original.status === 'ACTIVE' ? (
            <Badge tone="success">Actif</Badge>
          ) : (
            <Badge tone="danger">Désactivé</Badge>
          )}
          {row.original.mustChangePassword ? (
            <p className="text-xs text-amber-700">Mot de passe temporaire</p>
          ) : null}
        </div>
      ),
    },
    { header: 'MFA', cell: ({ row }) => (row.original.mfaEnabled ? 'Activé' : 'Non') },
    {
      header: 'Contact',
      cell: ({ row }) => (
        <span className="text-xs text-slate-600">
          {[row.original.email, row.original.phone].filter(Boolean).join(' · ') || '—'}
        </span>
      ),
    },
    { header: 'Créé le', cell: ({ row }) => fmt.date(row.original.createdAt) },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) =>
        row.original.role === 'ADMIN' ? (
          <span className="text-xs text-slate-500">Compte protégé</span>
        ) : (
          <div className="flex flex-wrap gap-1">
            {row.original.status === 'ACTIVE' ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAction({ type: 'disable', user: row.original })}
              >
                Désactiver
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  try {
                    await api.post(`/users/${row.original.id}/enable`);
                    toast.success('Compte réactivé.');
                    refresh();
                  } catch (e) {
                    toast.error((e as Error).message);
                  }
                }}
              >
                Réactiver
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setAction({ type: 'reset', user: row.original })}
            >
              Réinitialiser le mot de passe
            </Button>
          </div>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        description="Un seul compte ADMIN. Les comptes ne sont jamais supprimés : ils sont désactivés."
        actions={
          <Button onClick={() => setCreating(true)}>
            <UserPlus /> Nouveau gestionnaire
          </Button>
        }
      />
      <ErrorBanner error={users.error} />
      <DataTable columns={columns} data={users.data ?? []} loading={users.isLoading} />
      <CreateUserDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={(r) => {
          setTemp(r);
          refresh();
        }}
      />
      <TemporaryPasswordDialog result={temp} onClose={() => setTemp(null)} />
      <ConfirmDialog
        open={action?.type === 'disable'}
        onOpenChange={(o) => !o && setAction(null)}
        title={`Désactiver ${action?.user.fullName ?? ''} ?`}
        message="Toutes ses sessions seront révoquées et toute nouvelle connexion refusée. Son historique est conservé ; le compte pourra être réactivé."
        confirmLabel="Désactiver"
        destructive
        onConfirm={async () => {
          await api.post(`/users/${action!.user.id}/disable`);
          toast.success('Compte désactivé.');
          refresh();
        }}
      />
      <ConfirmDialog
        open={action?.type === 'reset'}
        onOpenChange={(o) => !o && setAction(null)}
        title={`Réinitialiser le mot de passe de ${action?.user.fullName ?? ''} ?`}
        message="Le mot de passe actuel devient inutilisable et toutes ses sessions sont révoquées. Un mot de passe temporaire sera affiché une seule fois."
        confirmLabel="Réinitialiser"
        onConfirm={async () => {
          setTemp(await api.post<TempPasswordResult>(`/users/${action!.user.id}/reset-password`));
          refresh();
        }}
      />
    </>
  );
}
