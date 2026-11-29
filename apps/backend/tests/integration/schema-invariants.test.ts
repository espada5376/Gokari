import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { closeDb, db } from '../../src/db/knex';
import { resetDatabase } from './helpers';

describe('invariants PostgreSQL', () => {
  afterAll(() => closeDb());

  it('respecte tous les invariants du schéma (stock, immutabilité, audit, alertes, SKU…)', async () => {
    await resetDatabase();
    const sql = readFileSync(path.join(__dirname, '..', 'sql', 'invariants.sql'), 'utf8');
    await expect(db().raw(sql)).resolves.toBeDefined();
  });
});
