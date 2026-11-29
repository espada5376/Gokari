import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { PaginationMeta } from '@gokari/shared';
import { errorMessage } from '../lib/api';
import { Button } from './ui/button';
import { Dialog } from './ui/dialog';

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-3xl text-base leading-7 text-slate-600">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function ErrorBanner({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-control"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{errorMessage(error)}</span>
    </div>
  );
}

export function Pagination({
  meta,
  onPage,
}: {
  meta: PaginationMeta | null | undefined;
  onPage: (page: number) => void;
}) {
  if (!meta || meta.totalPages <= 1) {
    return meta ? (
      <p className="mt-3 text-xs text-slate-500">{meta.totalItems} élément(s)</p>
    ) : null;
  }
  return (
    <nav className="mt-3 flex items-center justify-between text-sm" aria-label="Pagination">
      <span className="text-slate-500">
        Page {meta.currentPage} sur {meta.totalPages} · {meta.totalItems} élément(s)
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={meta.currentPage <= 1}
          onClick={() => onPage(meta.currentPage - 1)}
        >
          <ChevronLeft /> Précédent
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={meta.currentPage >= meta.totalPages}
          onClick={() => onPage(meta.currentPage + 1)}
        >
          Suivant <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}

/**
 * Confirmation explicite des opérations sensibles (14.12). Elle ne remplace
 * jamais les contrôles du backend.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  message,
  confirmLabel,
  destructive,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<unknown>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setError(null);
        onOpenChange(o);
      }}
      title={title}
    >
      <div className="space-y-4 text-sm text-slate-700">
        <div>{message}</div>
        <ErrorBanner error={error} />
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            Annuler
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'default'}
            loading={pending}
            onClick={async () => {
              setPending(true);
              setError(null);
              try {
                await onConfirm();
                onOpenChange(false);
              } catch (e) {
                setError(e);
              } finally {
                setPending(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

/** Affiche une valeur secrète une seule fois (mot de passe temporaire, codes de récupération). */
export function OneTimeSecret({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 shadow-control">
      <p className="text-xs font-medium text-amber-900">{label}</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="flex-1 break-all rounded bg-white px-2 py-1 font-mono text-sm">
          {value}
        </code>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(value);
            setCopied(true);
          }}
        >
          {copied ? 'Copié' : 'Copier'}
        </Button>
      </div>
    </div>
  );
}
