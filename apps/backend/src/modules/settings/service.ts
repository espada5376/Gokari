import type { Db } from '../../db/knex';
import { errors } from '../../lib/errors';
import { iso } from '../../lib/http';

export interface Settings {
  companyName: string;
  timezone: string;
  currency: 'XOF';
  dateFormat: string;
  timeFormat: string;
  decimalSeparator: ',' | '.';
  thousandsSeparator: ' ' | '.' | ',' | '';
  version: number;
  initializedAt: string | null;
  updatedAt: string | null;
}

export async function getSettings(conn: Db): Promise<Settings> {
  const row = await conn('app_settings').where({ id: 1 }).first();
  if (!row || !row.initialized_at) {
    throw errors.notFound('Installation non initialisée. Exécutez la procédure d’initialisation.');
  }
  return {
    companyName: row.company_name,
    timezone: row.timezone,
    currency: row.currency,
    dateFormat: row.date_format,
    timeFormat: row.time_format,
    decimalSeparator: row.decimal_separator,
    thousandsSeparator: row.thousands_separator,
    version: row.version,
    initializedAt: iso(row.initialized_at),
    updatedAt: iso(row.updated_at),
  };
}

export async function companyTimeZone(conn: Db): Promise<string> {
  return (await getSettings(conn)).timezone;
}
