import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('users', (table) => {
    table.integer('temp_password_use_count').notNullable().defaultTo(0);
    table.check('temp_password_use_count >= 0', [], 'users_temp_password_use_count_check');
  });

  // Préserve l'usage déjà enregistré par les versions qui n'autorisaient qu'une connexion.
  await knex('users').whereNotNull('temp_password_used_at').update({ temp_password_use_count: 1 });
}

export async function down(knex: Knex): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Retour arrière destructif interdit en production.');
  }
  await knex.schema.alterTable('users', (table) => {
    table.dropColumn('temp_password_use_count');
  });
}
