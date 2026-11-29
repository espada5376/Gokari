import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Le package partagé est consommé depuis ses sources TypeScript.
    alias: { '@gokari/shared': path.resolve(dirname, '../../packages/shared/src/index.ts') },
  },
  server: {
    port: 5173,
    // En local, l'API est servie sur la même origine : cookies SameSite=Lax.
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: false } },
  },
  build: { sourcemap: false },
});
