import { env } from './config/env';
import { closeDb, db } from './db/knex';
import { createApp } from './app';
import { logger } from './lib/logger';
import { initSentry } from './lib/sentry';
import { purgeSessions } from './session/pg-store';

async function main() {
  const e = env(); // refuse de démarrer si la configuration est invalide
  initSentry();
  await db().raw('SELECT 1');
  const app = createApp();
  const server = app.listen(e.PORT, () => {
    logger.info('server_started', { port: e.PORT, appEnv: e.APP_ENV, version: e.APP_VERSION });
  });

  // Purge horaire : sessions expirées, métadonnées > 90 jours, tentatives anciennes.
  const purge = setInterval(
    () => {
      purgeSessions(db())
        .then((r) => logger.info('maintenance_purge', r))
        .catch((err) =>
          logger.error('maintenance_purge_failed', { error: (err as Error).message }),
        );
    },
    60 * 60 * 1000,
  );
  purge.unref();

  const shutdown = (signal: string) => {
    logger.info('server_stopping', { signal });
    clearInterval(purge);
    server.close(() => {
      closeDb().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  logger.error('server_start_failed', { error: (err as Error).message });
  process.exit(1);
});
