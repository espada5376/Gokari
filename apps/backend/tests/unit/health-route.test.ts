import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { healthRouter } from '../../src/modules/health/routes';
import { db } from '../../src/db/knex';

vi.mock('../../src/db/knex', () => ({ db: vi.fn() }));
vi.mock('../../src/config/env', () => ({ env: () => ({ APP_VERSION: 'test-version' }) }));

const app = express();
app.use('/health', healthRouter);

describe('contrôle de santé', () => {
  beforeEach(() => vi.clearAllMocks());

  it('confirme la disponibilité de la base et de l’API', async () => {
    vi.mocked(db).mockReturnValue({
      raw: vi.fn().mockResolvedValue({ rows: [{ '?column?': 1 }] }),
    } as never);
    const response = await request(app).get('/health').expect(200);
    expect(response.body).toMatchObject({
      success: true,
      data: { status: 'ok', database: 'ok', version: 'test-version' },
      meta: null,
    });
    expect(response.body.data.dbLatencyMs).toEqual(expect.any(Number));
  });

  it('renvoie 503 si la base est indisponible', async () => {
    vi.mocked(db).mockReturnValue({
      raw: vi.fn().mockRejectedValue(new Error('offline')),
    } as never);
    const response = await request(app).get('/health').expect(503);
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Base de données indisponible.', details: [] },
      meta: null,
    });
  });
});
