import { existsSync } from 'node:fs';
import path from 'node:path';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const frontendEnvPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '.env');
if (existsSync(frontendEnvPath)) {
  loadEnvFile(frontendEnvPath);
}

/**
 * Tests E2E du scénario officiel de démonstration (registre 13.1).
 * Prérequis : backend + frontend démarrés, installation initialisée, variables
 * E2E_ADMIN_USERNAME, E2E_ADMIN_PASSWORD et E2E_ADMIN_TOTP_SECRET fournies.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: false,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
