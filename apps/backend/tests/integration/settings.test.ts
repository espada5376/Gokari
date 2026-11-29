import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, loginAdmin, mutate, resetDatabase, seedInstallation, type Session } from './helpers';

describe('paramètres de l’installation', () => {
  let admin: Session;

  beforeAll(async () => {
    await resetDatabase();
    await seedInstallation();
    admin = await loginAdmin();
  });

  it('expose les paramètres publics et authentifiés', async () => {
    const publicSettings = await admin.agent.get('/api/v1/settings/public').expect(200);
    expect(publicSettings.body.data).toMatchObject({
      companyName: 'Boutique Test',
      initialized: true,
    });
    await admin.agent.get('/api/v1/settings').expect(200);
    const unauthorized = await request(app).get('/api/v1/settings').expect(401);
    expect(unauthorized.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('valide le fuseau, la version, les séparateurs et journalise les changements', async () => {
    const initial = (await admin.agent.get('/api/v1/settings').expect(200)).body.data;
    await mutate(admin, 'patch', '/api/v1/settings')
      .send({ version: initial.version, timezone: 'Mars/Olympus' })
      .expect(400);
    await mutate(admin, 'patch', '/api/v1/settings')
      .send({ version: initial.version, decimalSeparator: initial.thousandsSeparator })
      .expect(400);

    const updated = await mutate(admin, 'patch', '/api/v1/settings')
      .send({
        version: initial.version,
        companyName: 'Boutique de Lomé',
        timezone: 'Africa/Lome',
        decimalSeparator: '.',
        thousandsSeparator: ',',
      })
      .expect(200);
    expect(updated.body.data).toMatchObject({
      companyName: 'Boutique de Lomé',
      timezone: 'Africa/Lome',
      decimalSeparator: '.',
      thousandsSeparator: ',',
      version: initial.version + 1,
    });
    await mutate(admin, 'patch', '/api/v1/settings')
      .send({ version: initial.version, companyName: 'Valeur obsolète' })
      .expect(409);
    await mutate(admin, 'patch', '/api/v1/settings')
      .send({ version: initial.version + 1, companyName: 'Boutique de Lomé' })
      .expect(200);
  });
});
