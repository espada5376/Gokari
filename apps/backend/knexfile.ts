import path from 'node:path';
import type { Knex } from 'knex';

/** Configuration utilisée par le script de migration (src/scripts/migrate.ts). */
export function migrationConfig(): Knex.MigratorConfig {
  return {
    directory: path.join(__dirname, 'migrations'),
    tableName: 'knex_migrations',
    loadExtensions: ['.ts', '.js'],
  };
}
