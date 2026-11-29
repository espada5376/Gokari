import * as Sentry from '@sentry/node';
import { env } from '../config/env';

let enabled = false;

/**
 * Suivi des erreurs (registre 6). Désactivé sans SENTRY_DSN.
 * Les en-têtes, cookies, corps de requête et données utilisateur sont retirés
 * avant transmission.
 */
export function initSentry(): void {
  const e = env();
  if (!e.SENTRY_DSN) return;
  Sentry.init({
    dsn: e.SENTRY_DSN,
    environment: e.APP_ENV,
    release: e.APP_VERSION,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies;
        delete event.request.headers;
        delete event.request.data;
        delete event.request.query_string;
      }
      delete event.user;
      return event;
    },
  });
  enabled = true;
}

export function captureException(err: unknown, correlationId?: string): void {
  if (!enabled) return;
  Sentry.withScope((scope) => {
    if (correlationId) scope.setTag('correlation_id', correlationId);
    Sentry.captureException(err);
  });
}
