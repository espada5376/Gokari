import type { ErrorCode, PaginationMeta } from '@gokari/shared';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '') + '/api/v1';

let csrfToken: string | undefined;
export function setCsrfToken(token: string | undefined) {
  csrfToken = token;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode | 'NETWORK_ERROR',
    message: string,
    public readonly details: { field: string; message: string }[] = [],
    public readonly correlationId?: string,
    public readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export interface ApiResult<T> {
  data: T;
  meta: PaginationMeta | null;
  replayed: boolean;
}

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  idempotencyKey?: string;
  signal?: AbortSignal;
}

/** Signale aux écrans qu'une session a expiré ou n'existe plus. */
export const UNAUTHENTICATED_EVENT = 'gokari:unauthenticated';

export async function request<T>(path: string, options: Options = {}): Promise<ApiResult<T>> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET') {
    headers['X-Requested-With'] = 'GOKARI';
    if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  }
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;

  let response: Response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      credentials: 'include',
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch {
    // Réponse perdue : l'opération n'est pas confirmée (16.11, registre 8.1).
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      'Impossible de joindre le serveur. L’opération n’a pas été confirmée : vérifiez avant de recommencer.',
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const error = payload?.error;
    const apiError = new ApiError(
      response.status,
      error?.code ?? 'INTERNAL_ERROR',
      error?.message ?? 'Une erreur inattendue est survenue.',
      error?.details ?? [],
      error?.correlationId ?? response.headers.get('X-Correlation-Id') ?? undefined,
      error?.extra ?? {},
    );
    if (
      response.status === 401 &&
      !path.startsWith('/auth/login') &&
      !path.startsWith('/auth/mfa')
    ) {
      window.dispatchEvent(new CustomEvent(UNAUTHENTICATED_EVENT, { detail: apiError.code }));
    }
    throw apiError;
  }
  return {
    data: payload.data as T,
    meta: payload.meta,
    replayed: response.headers.get('Idempotent-Replayed') === 'true',
  };
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal }).then((r) => r.data),
  list: <T>(path: string, signal?: AbortSignal) => request<T[]>(path, { signal }),
  post: <T>(path: string, body?: unknown, idempotencyKey?: string) =>
    request<T>(path, { method: 'POST', body: body ?? {}, idempotencyKey }).then((r) => r.data),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body }).then((r) => r.data),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }).then((r) => r.data),
};

/** Téléchargement d'un export CSV généré côté backend. */
export async function downloadCsv(path: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(BASE_URL + path, { credentials: 'include' });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Impossible de joindre le serveur.');
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      payload?.error?.code ?? 'INTERNAL_ERROR',
      payload?.error?.message ?? 'Export impossible.',
      [],
      payload?.error?.correlationId,
    );
  }
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const name = /filename="([^"]+)"/.exec(disposition)?.[1] ?? 'GOKARI_export.csv';
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** Message d'erreur lisible, avec l'identifiant de corrélation pour les erreurs inattendues. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.status >= 500 && error.correlationId
      ? `${error.message} (réf. ${error.correlationId})`
      : error.message;
  }
  return 'Une erreur inattendue est survenue.';
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}
