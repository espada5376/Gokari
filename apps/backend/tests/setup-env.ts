import { loadBackendEnv } from './load-env';

loadBackendEnv();

// Variables de test : aucune ne correspond à un secret réel.
process.env.NODE_ENV = 'test';
process.env.APP_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://gokari:change-me-locally@localhost:5432/gokari_test';
process.env.SESSION_SECRET ??= 'test-session-secret-not-for-production-0123456789';
process.env.MFA_ENCRYPTION_KEY ??= Buffer.alloc(32, 7).toString('base64');
process.env.FRONTEND_ORIGINS ??= 'http://localhost:5173';
process.env.ARGON2_MEMORY_KIB ??= '19456';
process.env.LOG_LEVEL ??= 'error';
