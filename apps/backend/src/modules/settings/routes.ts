import { Router } from 'express';
import { ERROR_CODES, updateSettingsSchema } from '@gokari/shared';
import { db } from '../../db/knex';
import { writeAudit } from '../../lib/audit';
import { errors } from '../../lib/errors';
import { ok, parse } from '../../lib/http';
import { isValidTimeZone } from '../../lib/time';
import { requireAdmin, requireAuth } from '../../middleware/auth';
import { getSettings } from './service';

export const settingsRouter = Router();

/** Nom de l'entreprise affiché sur l'écran de connexion. */
settingsRouter.get('/public', async (_req, res) => {
  const row = await db()('app_settings')
    .select('company_name', 'initialized_at')
    .where({ id: 1 })
    .first();
  ok(res, { companyName: row?.company_name ?? null, initialized: Boolean(row?.initialized_at) });
});

/** Paramètres nécessaires à l'utilisation (formats, fuseau, devise) : tous les rôles (12.2). */
settingsRouter.get('/', requireAuth(), async (_req, res) => {
  ok(res, await getSettings(db()));
});

const COLUMN: Record<string, string> = {
  companyName: 'company_name',
  timezone: 'timezone',
  decimalSeparator: 'decimal_separator',
  thousandsSeparator: 'thousands_separator',
};

/**
 * Modification atomique des paramètres (12.10) avec contrôle de version (12.11) :
 * la version consultée doit correspondre à la version enregistrée.
 */
settingsRouter.patch('/', requireAuth(), requireAdmin, async (req, res) => {
  req.auditTarget = { action: 'SETTINGS_UPDATE', resourceType: 'settings', resourceId: '1' };
  const input = parse(updateSettingsSchema, req.body);
  const k = db();
  if (input.timezone !== undefined) {
    const known = await k.raw('SELECT 1 FROM pg_timezone_names WHERE name = ?', [input.timezone]);
    if (!isValidTimeZone(input.timezone) || known.rows.length === 0) {
      throw errors.validation([{ field: 'timezone', message: 'Fuseau horaire IANA inconnu.' }]);
    }
  }
  const updated = await k.transaction(async (trx) => {
    const before = await trx('app_settings').where({ id: 1 }).forUpdate().first();
    if (!before) throw errors.notFound('Installation non initialisée.');
    if (before.version !== input.version) {
      throw errors.conflict(
        ERROR_CODES.VERSION_CONFLICT,
        'Les paramètres ont été modifiés entre-temps. Rechargez la page avant de réessayer.',
        { currentVersion: before.version },
      );
    }
    const patch: Record<string, unknown> = {};
    const changes: { parameter: string; before: unknown; after: unknown }[] = [];
    for (const [field, column] of Object.entries(COLUMN)) {
      const value = (input as Record<string, unknown>)[field];
      if (value !== undefined && value !== before[column]) {
        patch[column] = value;
        changes.push({ parameter: field, before: before[column], after: value });
      }
    }
    const decimal = (patch.decimal_separator ?? before.decimal_separator) as string;
    const thousands = (patch.thousands_separator ?? before.thousands_separator) as string;
    if (decimal === thousands) {
      throw errors.validation([
        {
          field: 'thousandsSeparator',
          message: 'Les séparateurs décimal et des milliers doivent être différents.',
        },
      ]);
    }
    if (changes.length === 0) return before;
    const [after] = await trx('app_settings')
      .where({ id: 1, version: input.version })
      .update({
        ...patch,
        version: before.version + 1,
        updated_at: trx.fn.now(),
        updated_by: req.user!.id,
      })
      .returning('*');
    for (const change of changes) {
      await writeAudit(trx, req.ctx, {
        actor: { type: 'USER', userId: req.user!.id, label: req.user!.username },
        action: 'SETTING_UPDATED',
        resourceType: 'settings',
        resourceId: '1',
        result: 'SUCCESS',
        details: change,
      });
    }
    return after;
  });
  void updated;
  ok(res, await getSettings(k));
});
