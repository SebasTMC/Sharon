import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4397',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    actionTimeout: 12000,
    trace: 'retain-on-failure',
  },
  webServer: { command: 'node tests/sitios.mjs', url: 'http://127.0.0.1:4397', timeout: 120000 },
  projects: [
    { name: 'Chromium', use: { browserName: 'chromium', viewport: { width: 1366, height: 768 } } },
    { name: 'Firefox', use: { browserName: 'firefox', viewport: { width: 768, height: 1024 } } },
    {
      name: 'WebKit móvil',
      use: {
        browserName: 'webkit',
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'Chromium móvil',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 740 },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],
});
