import { loadBackendEnv } from './load-env';

/**
 * Réinitialise la base de test PostgreSQL réelle puis applique les migrations.
 * Refuse toute base dont le nom ne se termine pas par "_test".
 */
export default async function setup() {
  // globalSetup runs before setupFiles, so load .env here before importing app config.
  loadBackendEnv();

  const [{ default: knexFactory }, { migrationConfig }] = await Promise.all([
    import('knex'),
    import('../knexfile.js'),
  ]);
  const url =
    process.env.TEST_DATABASE_URL ??
    'postgres://gokari:change-me-locally@localhost:5432/gokari_test';
  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL doit désigner une base dont le nom se termine par _test.');
  }
  const knex = knexFactory({ client: 'pg', connection: url });
  try {
    await knex.raw('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await knex.migrate.latest(migrationConfig());
  } finally {
    await knex.destroy();
  }
}
