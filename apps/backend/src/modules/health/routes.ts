import { Router } from 'express';
import { env } from '../../config/env';
import { db } from '../../db/knex';

export const healthRouter = Router();

/** Contrôle de santé (16.2.1, 18.13) : API et connectivité PostgreSQL. */
healthRouter.get('/', async (_req, res) => {
  const started = Date.now();
  try {
    await db().raw('SELECT 1');
    res.json({
      success: true,
      data: {
        status: 'ok',
        database: 'ok',
        version: env().APP_VERSION,
        dbLatencyMs: Date.now() - started,
      },
      meta: null,
    });
  } catch {
    res.status(503).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Base de données indisponible.', details: [] },
      meta: null,
    });
  }
});
