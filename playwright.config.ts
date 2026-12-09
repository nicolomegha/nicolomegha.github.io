import { defineConfig, devices } from '@playwright/test';

// Prova il sito compilato (npm run build) servito da vite preview, su desktop e telefono.
// SwiftShader dà a Chromium headless un WebGL software, così si prova anche la scrivania 3D.
const webgl = { launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } };

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:4173' },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...webgl } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...webgl } },
  ],
});
