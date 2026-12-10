/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Sito statico per GitHub Pages su https://nicolomegha.github.io (repository nicolomegha.github.io, base "/").
// Per pubblicarlo in una sottocartella (es. /portfolio/) avvia la build con BASE_PATH=/portfolio/.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  // three.js da solo pesa circa 700 kB: viene caricato a parte, solo nelle versioni 3D, e diviso in pezzi.
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('postprocessing')) return 'post';
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test-setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
