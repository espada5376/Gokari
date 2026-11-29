import request from 'supertest';
import { createApp } from '../../src/app';
import { db } from '../../src/db/knex';
import { hashPassword } from '../../src/lib/passwords';
import { totpAt } from '../../src/lib/totp';

export const app = createApp();
export const ADMIN_PASSWORD = 'phrase de passe admin tres longue';

type Agent = ReturnType<typeof request.agent>;

export interface Session {
  agent: Agent;
  csrf: string;
  userId: string;
}

/** Requête mutante avec les en-têtes CSRF exigés. */
export function mutate(session: Session, method: 'post' | 'patch' | 'delete', url: string) {
  return session.agent[method](url)
    .set('X-Requested-With', 'GOKARI')
    .set('X-CSRF-Token', session.csrf);
}

/** Vide les données entre les fichiers de test (triggers de protection suspendus le temps du nettoyage). */
export async function resetDatabase(): Promise<void> {
  const knex = db();
  await knex.raw(`
    ALTER TABLE audit_events DISABLE TRIGGER USER;
    ALTER TABLE stock_movements DISABLE TRIGGER USER;
    ALTER TABLE stock_alerts DISABLE TRIGGER USER;
    ALTER TABLE users DISABLE TRIGGER USER;
    ALTER TABLE sku_registry DISABLE TRIGGER USER;
    ALTER TABLE category_usages DISABLE TRIGGER USER;
    ALTER TABLE unit_usages DISABLE TRIGGER USER;
    ALTER TABLE app_settings DISABLE TRIGGER USER;
    TRUNCATE idempotency_keys, stock_alerts, stock_movements, products, sku_registry, category_usages,
             unit_usages, categories, audit_events, auth_failures, user_sessions, mfa_recovery_codes,
             app_settings RESTART IDENTITY;
    DELETE FROM units WHERE unit_type = 'CUSTOM';
    DELETE FROM users;
    ALTER TABLE audit_events ENABLE TRIGGER USER;
    ALTER TABLE stock_movements ENABLE TRIGGER USER;
    ALTER TABLE stock_alerts ENABLE TRIGGER USER;
    ALTER TABLE users ENABLE TRIGGER USER;
    ALTER TABLE sku_registry ENABLE TRIGGER USER;
    ALTER TABLE category_usages ENABLE TRIGGER USER;
    ALTER TABLE unit_usages ENABLE TRIGGER USER;
    ALTER TABLE app_settings ENABLE TRIGGER USER;
  `);
}

/** Installation initialisée avec un ADMIN au mot de passe définitif mais sans MFA. */
export async function seedInstallation(): Promise<{ adminId: string }> {
  const knex = db();
  await knex('app_settings').insert({
    id: 1,
    company_name: 'Boutique Test',
    initialized_at: knex.fn.now(),
  });
  const [admin] = await knex('users')
    .insert({
      username: 'Admin',
      username_normalized: 'admin',
      full_name: 'Admin Test',
      role: 'ADMIN',
      password_hash: await hashPassword(ADMIN_PASSWORD),
      must_change_password: false,
    })
    .returning('id');
  return { adminId: admin.id };
}

/** Connexion ADMIN complète, avec configuration du MFA si nécessaire. Retourne la session FULL. */
export async function loginAdmin(
  state: { totpSecret?: string } = {},
): Promise<Session & { totpSecret: string }> {
  const agent = request.agent(app);
  const login = await agent
    .post('/api/v1/auth/login')
    .set('X-Requested-With', 'GOKARI')
    .send({ username: 'admin', password: ADMIN_PASSWORD })
    .expect(200);
  let csrf: string = login.body.data.csrfToken;
  const userId: string = login.body.data.user.id;
  if (login.body.data.stage === 'MFA_SETUP_REQUIRED') {
    const setup = await agent
      .post('/api/v1/auth/mfa/setup/start')
      .set('X-Requested-With', 'GOKARI')
      .set('X-CSRF-Token', csrf)
      .expect(200);
    state.totpSecret = setup.body.data.secret as string;
    const confirm = await agent
      .post('/api/v1/auth/mfa/setup/confirm')
      .set('X-Requested-With', 'GOKARI')
      .set('X-CSRF-Token', csrf)
      .send({ code: totpAt(state.totpSecret, Date.now()) })
      .expect(200);
    csrf = confirm.body.data.session.csrfToken;
  } else if (login.body.data.stage === 'MFA_REQUIRED') {
    // Code du pas suivant pour éviter le refus anti-rejeu dans un même intervalle.
    const verify = await agent
      .post('/api/v1/auth/mfa/verify')
      .set('X-Requested-With', 'GOKARI')
      .set('X-CSRF-Token', csrf)
      .send({ code: totpAt(state.totpSecret!, Date.now() + 30_000) })
      .expect(200);
    csrf = verify.body.data.csrfToken;
  }
  return { agent, csrf, userId, totpSecret: state.totpSecret! };
}

/** Crée un GESTIONNAIRE via l'API puis le connecte avec un mot de passe définitif. */
export async function createAndLoginManager(admin: Session, username = 'gest1') {
  const created = await mutate(admin, 'post', '/api/v1/users')
    .send({ fullName: 'Gestionnaire Test', username })
    .expect(201);
  const agent = request.agent(app);
  const login = await agent
    .post('/api/v1/auth/login')
    .set('X-Requested-With', 'GOKARI')
    .send({ username, password: created.body.data.temporaryPassword })
    .expect(200);
  const password = `nouvelle phrase de passe ${username}`;
  const changed = await agent
    .post('/api/v1/auth/password/change')
    .set('X-Requested-With', 'GOKARI')
    .set('X-CSRF-Token', login.body.data.csrfToken)
    .send({ currentPassword: created.body.data.temporaryPassword, newPassword: password })
    .expect(200);
  return {
    agent,
    csrf: changed.body.data.csrfToken as string,
    userId: created.body.data.user.id as string,
    password,
    temporaryPassword: created.body.data.temporaryPassword as string,
  };
}
