import { defineConfig, devices } from '@playwright/test';

// Prova il sito compilato (npm run build) servito da vite preview, su desktop e telefono.
// SwiftShader dà a Chromium headless un WebGL software, così si prova anche il viaggio 3D.
// Porta del server di prova: E2E_PORT=4180 npm run test:e2e se la 4173 è occupata.
const port = Number(process.env.E2E_PORT ?? 4173);
const webgl = { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } };

export default defineConfig({
  testDir: './e2e',
  // ogni test aspetta che il terminale d'avvio finisca e la scena 3D giri in software: serve margine
  timeout: 60_000,
  use: { baseURL: `http://localhost:${port}` },
  webServer: { command: `npm run preview -- --port ${port} --strictPort`, port, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...webgl } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...webgl } },
  ],
});
