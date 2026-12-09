/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Sito statico per GitHub Pages su https://nicolomegha.github.io (repository nicolomegha.github.io, base "/").
// Per pubblicarlo in una sottocartella (es. /portfolio/) avvia la build con BASE_PATH=/portfolio/.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  build: { sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
