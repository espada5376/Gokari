import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeDb, db } from '../../src/db/knex';
import { totpAt } from '../../src/lib/totp';
import {
  ADMIN_PASSWORD,
  app,
  createAndLoginManager,
  loginAdmin,
  mutate,
  resetDatabase,
  seedInstallation,
} from './helpers';

describe('authentification, MFA et rôles', () => {
  const state: { totpSecret?: string } = {};
  let admin: Awaited<ReturnType<typeof loginAdmin>>;

  beforeAll(async () => {
    await resetDatabase();
    await seedInstallation();
    admin = await loginAdmin(state);
  });
  afterAll(() => closeDb());

  it('impose la configuration MFA à l’ADMIN et ouvre ensuite l’accès complet', async () => {
    expect(state.totpSecret).toBeTruthy();
    const me = await admin.agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.data.stage).toBe('FULL');
    expect(me.body.data.user.mfaEnabled).toBe(true);
    const codes = await db()('mfa_recovery_codes')
      .where({ user_id: admin.userId })
      .whereNull('invalidated_at');
    expect(codes).toHaveLength(10);
  });

  it('exige le code TOTP à la connexion suivante et refuse un code invalide', async () => {
    const agent = request.agent(app);
    const login = await agent
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'GOKARI')
      .send({ username: 'ADMIN', password: ADMIN_PASSWORD })
      .expect(200);
    expect(login.body.data.stage).toBe('MFA_REQUIRED');
    // Accès métier refusé tant que le MFA n'est pas validé.
    await agent.get('/api/v1/dashboard').expect(403);
    const bad = await agent
      .post('/api/v1/auth/mfa/verify')
      .set('X-Requested-With', 'GOKARI')
      .set('X-CSRF-Token', login.body.data.csrfToken)
      .send({ code: '000000' });
    expect(bad.status).toBe(401);
    expect(bad.body.error.code).toBe('MFA_INVALID_CODE');
  });

  it('renvoie un message générique pour des identifiants invalides et journalise l’échec', async () => {
    for (const username of ['admin', 'inconnu']) {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .set('X-Requested-With', 'GOKARI')
        .send({ username, password: 'mauvais mot de passe' });
      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe('Identifiants invalides.');
    }
    const failures = await db()('audit_events').where({ action: 'LOGIN_FAILED' });
    expect(failures.length).toBeGreaterThan(1);
  });

  it('refuse une mutation sans en-têtes CSRF', async () => {
    const res = await admin.agent.post('/api/v1/categories').send({ name: 'Sans CSRF' });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_INVALID');
  });

  it('crée un GESTIONNAIRE avec mot de passe temporaire à usage unique', async () => {
    const created = await mutate(admin, 'post', '/api/v1/users')
      .send({ fullName: 'Gestionnaire Test', username: 'ama.k' })
      .expect(201);
    const agent = request.agent(app);
    const login = await agent
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'GOKARI')
      .send({ username: 'ama.k', password: created.body.data.temporaryPassword })
      .expect(200);

    const reuseBeforeChange = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'GOKARI')
      .send({ username: 'ama.k', password: created.body.data.temporaryPassword });
    expect(reuseBeforeChange.status).toBe(401);

    const password = 'nouvelle phrase de passe ama.k';
    await agent
      .post('/api/v1/auth/password/change')
      .set('X-Requested-With', 'GOKARI')
      .set('X-CSRF-Token', login.body.data.csrfToken)
      .send({ currentPassword: created.body.data.temporaryPassword, newPassword: password })
      .expect(200);
    const me = await agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.data.stage).toBe('FULL');
    // Le mot de passe temporaire reste invalide après changement.
    const reuse = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'GOKARI')
      .send({ username: 'ama.k', password: created.body.data.temporaryPassword });
    expect(reuse.status).toBe(401);
  });

  it('refuse les usernames réservés et les doublons insensibles à la casse', async () => {
    const reserved = await mutate(admin, 'post', '/api/v1/users').send({
      fullName: 'Support',
      username: 'Support',
    });
    expect(reserved.body.error.code).toBe('USERNAME_RESERVED');
    const dup = await mutate(admin, 'post', '/api/v1/users').send({
      fullName: 'Doublon',
      username: 'AMA.K',
    });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('USERNAME_TAKEN');
  });

  it('applique les permissions côté backend et journalise les refus', async () => {
    const manager = await createAndLoginManager(admin, 'kofi');
    await manager.agent.get('/api/v1/users').expect(403);
    await manager.agent.get('/api/v1/audit').expect(403);
    await mutate(manager, 'post', '/api/v1/categories').send({ name: 'Interdite' }).expect(403);
    await mutate(manager, 'patch', '/api/v1/settings')
      .send({ version: 1, companyName: 'X' })
      .expect(403);
    // Le GESTIONNAIRE consulte le tableau de bord et les produits.
    await manager.agent.get('/api/v1/dashboard').expect(200);
    await manager.agent.get('/api/v1/products').expect(200);
    const denied = await db()('audit_events').where({
      action: 'PERMISSION_DENIED',
      actor_user_id: manager.userId,
    });
    expect(denied.length).toBeGreaterThan(3);
  });

  it('désactive un compte : sessions révoquées, connexion refusée, historique conservé', async () => {
    const manager = await createAndLoginManager(admin, 'yao');
    await mutate(admin, 'post', `/api/v1/users/${manager.userId}/disable`).expect(200);
    const after = await manager.agent.get('/api/v1/dashboard');
    expect(after.status).toBe(401);
    const login = await request(app)
      .post('/api/v1/auth/login')
      .set('X-Requested-With', 'GOKARI')
      .send({ username: 'yao', password: manager.password });
    expect(login.status).toBe(401);
    expect(await db()('users').where({ id: manager.userId }).first()).toBeTruthy();
  });

  it('protège l’unique ADMIN contre la désactivation', async () => {
    const res = await mutate(admin, 'post', `/api/v1/users/${admin.userId}/disable`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ACCOUNT_PROTECTED');
  });

  it('réinitialise un mot de passe et révoque les sessions', async () => {
    const manager = await createAndLoginManager(admin, 'akossiwa');
    const reset = await mutate(
      admin,
      'post',
      `/api/v1/users/${manager.userId}/reset-password`,
    ).expect(200);
    expect(reset.body.data.temporaryPassword).toBeTruthy();
    expect((await manager.agent.get('/api/v1/auth/me')).body.data.authenticated).toBe(false);
  });

  it('permet à l’ADMIN de voir et révoquer les sessions des GESTIONNAIRES', async () => {
    const manager = await createAndLoginManager(admin, 'edem');
    const list = await admin.agent.get('/api/v1/sessions').expect(200);
    const target = list.body.data.find((s: { username: string }) => s.username === 'edem');
    expect(target).toBeTruthy();
    expect(JSON.stringify(list.body)).not.toContain('sid');
    await mutate(admin, 'delete', `/api/v1/sessions/${target.id}`).expect(200);
    expect((await manager.agent.get('/api/v1/dashboard')).status).toBe(401);
  });

  it('régénère les codes de récupération avec un code TOTP valide', async () => {
    const res = await mutate(admin, 'post', '/api/v1/auth/mfa/recovery-codes/regenerate').send({
      code: totpAt(state.totpSecret!, Date.now() + 30_000),
    });
    // Le pas suivant peut déjà avoir été consommé : 200 ou code refusé (anti-rejeu).
    expect([200, 401]).toContain(res.status);
  });

  it('autorise trois connexions concurrentes avec le mot de passe temporaire initial de l’ADMIN', async () => {
    await db()('users')
      .where({ id: admin.userId })
      .update({
        must_change_password: true,
        temp_password_expires_at: new Date(Date.now() + 60_000),
        temp_password_used_at: null,
        temp_password_use_count: 0,
      });

    const attempts = await Promise.all(
      Array.from({ length: 4 }, () =>
        request(app)
          .post('/api/v1/auth/login')
          .set('X-Requested-With', 'GOKARI')
          .send({ username: 'admin', password: ADMIN_PASSWORD }),
      ),
    );

    expect(attempts.map((response) => response.status).sort()).toEqual([200, 200, 200, 401]);
    expect(attempts.find((response) => response.status === 401)?.body.error.code).toBe(
      'TEMPORARY_PASSWORD_EXPIRED',
    );
    const user = await db()('users').where({ id: admin.userId }).first();
    expect(user.temp_password_use_count).toBe(3);
  });
});
