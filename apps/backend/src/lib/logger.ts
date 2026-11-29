import { env } from '../config/env';

type Level = 'debug' | 'info' | 'warn' | 'error';
const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

const SENSITIVE_KEY =
  /pass(word)?|secret|token|cookie|authorization|otp|totp|recovery|^sid$|sessionid/i;

/** Expurge récursivement les valeurs sensibles (3.10, 13.10). */
export function redact(value: unknown, depth = 0): unknown {
  if (depth > 6 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => redact(v, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
    out[key] = SENSITIVE_KEY.test(key) ? '[EXPURGÉ]' : redact(v, depth + 1);
  }
  return out;
}

function write(level: Level, event: string, fields: Record<string, unknown> = {}) {
  let threshold: Level = 'info';
  try {
    threshold = env().LOG_LEVEL;
  } catch {
    // configuration pas encore chargée : niveau par défaut
  }
  if (ORDER[level] < ORDER[threshold]) return;
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    service: 'gokari-backend',
    event,
    ...(redact(fields) as Record<string, unknown>),
  });
  if (level === 'error' || level === 'warn') process.stderr.write(line + '\n');
  else process.stdout.write(line + '\n');
}

export const logger = {
  debug: (event: string, fields?: Record<string, unknown>) => write('debug', event, fields),
  info: (event: string, fields?: Record<string, unknown>) => write('info', event, fields),
  warn: (event: string, fields?: Record<string, unknown>) => write('warn', event, fields),
  error: (event: string, fields?: Record<string, unknown>) => write('error', event, fields),
};
