import { existsSync } from 'node:fs';
import { open } from 'node:fs/promises';
import { resolve } from 'node:path';
import { env } from '../config/env';
import { logger } from './logger';

const CURRENT_DIRECTORY = process.cwd();
const PROJECT_ROOT = existsSync(resolve(CURRENT_DIRECTORY, 'apps/backend/package.json'))
  ? CURRENT_DIRECTORY
  : resolve(CURRENT_DIRECTORY, '../../');
const CREDENTIALS_FILE = resolve(PROJECT_ROOT, '.temporary-credentials.jsonl');

type TemporaryCredentialPurpose = 'initial-admin' | 'manager-created' | 'password-reset';

/** Store only short-lived credentials in local development, never in other environments. */
export async function saveLocalTemporaryCredential(input: {
  username: string;
  temporaryPassword: string;
  expiresAt: Date;
  purpose: TemporaryCredentialPurpose;
}): Promise<boolean> {
  if (env().APP_ENV !== 'local') return false;

  try {
    const file = await open(CREDENTIALS_FILE, 'a', 0o600);
    try {
      await file.chmod(0o600);
      await file.writeFile(
        `${JSON.stringify({
          ...input,
          expiresAt: input.expiresAt.toISOString(),
          issuedAt: new Date().toISOString(),
        })}\n`,
        'utf8',
      );
    } finally {
      await file.close();
    }
    return true;
  } catch (error) {
    logger.warn('temporary_credentials_file_write_failed', {
      file: '.temporary-credentials.jsonl',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  }
}
