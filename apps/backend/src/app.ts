import cors from 'cors';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { env } from './config/env';
import { db } from './db/knex';
import { loadUser } from './middleware/auth';
import { requestContext } from './middleware/context';
import { CLIENT_HEADER, CSRF_HEADER, csrfProtection } from './middleware/csrf';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { alertsRouter } from './modules/alerts/routes';
import { auditRouter } from './modules/audit/routes';
import { authRouter } from './modules/auth/routes';
import { categoriesRouter } from './modules/categories/routes';
import { dashboardRouter } from './modules/dashboard/routes';
import { exportsRouter } from './modules/exports/routes';
import { healthRouter } from './modules/health/routes';
import { movementsRouter } from './modules/movements/routes';
import { productsRouter } from './modules/products/routes';
import { sessionsRouter } from './modules/sessions/routes';
import { settingsRouter } from './modules/settings/routes';
import { unitsRouter } from './modules/units/routes';
import { meRouter, usersRouter } from './modules/users/routes';
import { SESSION_COOKIE, cookieOptions } from './session/cookie';
import { PgSessionStore } from './session/pg-store';
import './types';

export function createApp() {
  const e = env();
  const app = express();

  app.disable('x-powered-by');
  if (e.TRUST_PROXY > 0) app.set('trust proxy', e.TRUST_PROXY);

  app.use(requestContext);
  app.use(
    helmet({
      // API JSON uniquement : politique stricte.
      contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
      crossOriginResourcePolicy: { policy: 'same-site' },
    }),
  );
  // CORS strict : seules les origines du frontend sont autorisées (registre 5.3).
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || e.FRONTEND_ORIGINS.includes(origin)),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      allowedHeaders: [
        'Content-Type',
        CSRF_HEADER,
        CLIENT_HEADER,
        'Idempotency-Key',
        'X-Correlation-Id',
      ],
      exposedHeaders: ['X-Correlation-Id', 'Idempotent-Replayed', 'Content-Disposition'],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  app.use(
    session({
      name: SESSION_COOKIE,
      secret: e.SESSION_SECRET,
      store: new PgSessionStore(db()),
      resave: false,
      saveUninitialized: false,
      rolling: false,
      proxy: e.TRUST_PROXY > 0,
      cookie: cookieOptions(),
    }),
  );
  app.use(loadUser);
  app.use(csrfProtection);

  const api = express.Router();
  api.use('/health', healthRouter);
  api.use('/auth', authRouter);
  api.use('/me', meRouter);
  api.use('/users', usersRouter);
  api.use('/sessions', sessionsRouter);
  api.use('/settings', settingsRouter);
  api.use('/categories', categoriesRouter);
  api.use('/units', unitsRouter);
  api.use('/products', productsRouter);
  api.use('/movements', movementsRouter);
  api.use('/alerts', alertsRouter);
  api.use('/dashboard', dashboardRouter);
  api.use('/exports', exportsRouter);
  api.use('/audit', auditRouter);
  app.use('/api/v1', api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
