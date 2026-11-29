import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { Knex } from 'knex';

// Knex/Vitest may load this migration as an ES module, where __dirname is absent.
// Workspace scripts run from apps/backend; direct root-level invocations run from the repo root.
const sqlDirectory = [
  path.resolve(process.cwd(), 'migrations', 'sql'),
  path.resolve(process.cwd(), 'apps', 'backend', 'migrations', 'sql'),
].find(existsSync);

if (!sqlDirectory) {
  throw new Error('Impossible de trouver le répertoire apps/backend/migrations/sql.');
}

const sql = (name: string) => readFileSync(path.join(sqlDirectory, name), 'utf8');

export async function up(knex: Knex): Promise<void> {
  await knex.raw(sql('001_initial_schema.up.sql'));
}

export async function down(knex: Knex): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Retour arrière destructif interdit en production.');
  }
  await knex.raw(sql('001_initial_schema.down.sql'));
}
