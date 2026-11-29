import knexFactory, { type Knex } from 'knex';
import pg from 'pg';
import { env } from '../config/env';

// Les NUMERIC restent des chaînes (aucune conversion flottante) : comportement par défaut de pg.
// Les BIGINT (OID 20) sont convertis en chaîne également.
pg.types.setTypeParser(20, (v) => v);

let instance: Knex | undefined;

export function createKnex(databaseUrl: string, ssl: boolean, poolMax = 10): Knex {
  return knexFactory({
    client: 'pg',
    connection: {
      connectionString: databaseUrl,
      ssl: ssl ? { rejectUnauthorized: true } : false,
    },
    pool: { min: 0, max: poolMax },
    acquireConnectionTimeout: 10_000,
  });
}

export function db(): Knex {
  if (!instance) {
    const e = env();
    instance = createKnex(e.DATABASE_URL, e.DATABASE_SSL, e.DATABASE_POOL_MAX);
  }
  return instance;
}

export async function closeDb(): Promise<void> {
  if (instance) {
    await instance.destroy();
    instance = undefined;
  }
}

export type Db = Knex | Knex.Transaction;
