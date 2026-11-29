/**
 * Initialisation sécurisée de l'installation et du premier ADMIN (3.3, 12.12).
 *
 *   npm run admin:init -- --company "Ma Boutique" --username admin --full-name "Prénom Nom"
 *
 * - ne modifie rien et journalise si l'installation est déjà initialisée ;
 * - transaction unique + verrou consultatif : aucune initialisation partielle ni concurrente ;
 * - mot de passe temporaire aléatoire affiché UNE SEULE FOIS sur la sortie standard ;
 * - changement du mot de passe puis configuration TOTP imposés à la première connexion ;
 * - événements d'audit sans aucun secret.
 */
import {
  ADMIN_TEMP_PASSWORD_MAX_USES,
  DEFAULT_TIMEZONE,
  PREDEFINED_UNITS,
  TEMP_PASSWORD_TTL_MS,
  fullNameSchema,
  usernameSchema,
} from '@gokari/shared';
import { z } from 'zod';
import { closeDb, db } from '../db/knex';
import { writeAudit } from '../lib/audit';
import { generateTemporaryPassword } from '../lib/crypto';
import { saveLocalTemporaryCredential } from '../lib/local-temporary-credentials';
import { hashPassword } from '../lib/passwords';
import { isValidTimeZone } from '../lib/time';
import { readArgs } from './args';

const INIT_LOCK = 4_242_001;

const schema = z.object({
  company: z.string().trim().min(1, '--company est obligatoire').max(150),
  username: usernameSchema,
  'full-name': fullNameSchema,
  timezone: z.string().default(DEFAULT_TIMEZONE).refine(isValidTimeZone, 'Fuseau horaire invalide'),
});

async function main() {
  const args = schema.parse(readArgs(process.argv.slice(2)));
  const knex = db();
  const temporaryPassword = generateTemporaryPassword(20);
  const hash = await hashPassword(temporaryPassword);
  const temporaryPasswordExpiresAt = new Date(Date.now() + TEMP_PASSWORD_TTL_MS);
  const system = { type: 'SYSTEM' as const, label: 'admin:init' };

  const result = await knex.transaction(async (trx) => {
    await trx.raw('SELECT pg_advisory_xact_lock(?)', [INIT_LOCK]);
    const existing = await trx('app_settings').where({ id: 1 }).first();
    const admin = await trx('users').where({ role: 'ADMIN' }).first();
    if (existing?.initialized_at || admin) return { refused: true as const };

    await trx('app_settings')
      .insert({ id: 1, company_name: args.company.replace(/\s+/g, ' '), timezone: args.timezone })
      .onConflict('id')
      .merge(['company_name', 'timezone']);

    const units = await trx('units')
      .where({ unit_type: 'PREDEFINED' })
      .count<{ count: string }[]>({ count: '*' });
    if (Number(units[0]?.count) !== PREDEFINED_UNITS.length) {
      throw new Error('Unités prédéfinies incomplètes : exécutez d’abord les migrations.');
    }

    const [user] = await trx('users')
      .insert({
        username: args.username,
        username_normalized: args.username.toLowerCase(),
        full_name: args['full-name'],
        role: 'ADMIN',
        status: 'ACTIVE',
        password_hash: hash,
        must_change_password: true,
        temp_password_expires_at: temporaryPasswordExpiresAt,
      })
      .returning(['id', 'username']);

    await trx('app_settings')
      .where({ id: 1 })
      .update({ initialized_at: trx.fn.now(), updated_by: user.id });
    await writeAudit(trx, null, {
      actor: system,
      action: 'INSTALLATION_INITIALIZED',
      resourceType: 'settings',
      resourceId: '1',
      result: 'SUCCESS',
      details: { company: args.company, timezone: args.timezone, currency: 'XOF' },
    });
    await writeAudit(trx, null, {
      actor: system,
      action: 'ADMIN_CREATED',
      resourceType: 'user',
      resourceId: user.id,
      result: 'SUCCESS',
      details: { username: user.username, mfaRequired: true },
    });
    return { refused: false as const, user };
  });

  if (result.refused) {
    await writeAudit(knex, null, {
      actor: system,
      action: 'INSTALLATION_INIT_REFUSED',
      resourceType: 'settings',
      resourceId: '1',
      result: 'REFUSED',
      details: { reason: 'ALREADY_INITIALIZED' },
    });
    console.log(
      'Information : cette installation est déjà initialisée. Aucune donnée n’a été modifiée ; le démarrage peut continuer.',
    );
    return;
  }

  const credentialSaved = await saveLocalTemporaryCredential({
    username: result.user.username,
    temporaryPassword,
    expiresAt: temporaryPasswordExpiresAt,
    purpose: 'initial-admin',
  });

  console.log('\nInstallation GOKARI initialisée.');
  console.log(`  ADMIN : ${result.user.username}`);
  console.log(
    `  Mot de passe temporaire (affiché une seule fois, valable 24 h et ${ADMIN_TEMP_PASSWORD_MAX_USES} connexions réussies) : ${temporaryPassword}`,
  );
  console.log(
    '  À la première connexion : changement du mot de passe puis configuration du MFA TOTP.\n',
  );
  console.log(
    credentialSaved
      ? '  Mot de passe temporaire également conservé dans .temporary-credentials.jsonl (mode 600).'
      : '  Mot de passe temporaire non enregistré dans un fichier local ; conserve-le maintenant.\n',
  );
}

main()
  .catch((err) => {
    console.error(`Échec de l’initialisation : ${(err as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => closeDb());
