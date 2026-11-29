/**
 * Migrations Knex versionnées (registre 5.5), exécutées explicitement :
 *   npm run db:migrate      -> applique les migrations en attente
 *   npm run db:rollback     -> annule le dernier lot (refusé en production)
 */
import { migrationConfig } from '../../knexfile';
import { env } from '../config/env';
import { createKnex } from '../db/knex';

// MIGRATION_DATABASE_URL permet d'utiliser le rôle propriétaire pour les migrations
// tandis que l'API se connecte avec un rôle applicatif restreint (13.7).
const e = env();
const knex = createKnex(process.env.MIGRATION_DATABASE_URL || e.DATABASE_URL, e.DATABASE_SSL, 2);

async function main() {
  const command = process.argv[2] ?? 'latest';
  if (command === 'latest') {
    const [batch, files] = await knex.migrate.latest(migrationConfig());
    console.log(
      files.length ? `Lot ${batch} appliqué : ${files.join(', ')}` : 'Schéma déjà à jour.',
    );
  } else if (command === 'rollback') {
    if (process.env.NODE_ENV === 'production') throw new Error('Rollback interdit en production.');
    const [batch, files] = await knex.migrate.rollback(migrationConfig());
    console.log(files.length ? `Lot ${batch} annulé : ${files.join(', ')}` : 'Rien à annuler.');
  } else if (command === 'status') {
    const [done, pending] = await knex.migrate.list(migrationConfig());
    console.log({ done: done.length, pending: pending.length });
  } else {
    throw new Error(`Commande inconnue : ${command}`);
  }
}

main()
  .catch((err) => {
    console.error(`Échec de la migration : ${(err as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => knex.destroy());
