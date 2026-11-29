import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';

const backendEnvPath = resolve(process.cwd(), '.env');

/** Load the backend's .env while keeping variables supplied by the caller. */
export function loadBackendEnv(): void {
  if (existsSync(backendEnvPath)) {
    loadEnvFile(backendEnvPath);
  }
}
