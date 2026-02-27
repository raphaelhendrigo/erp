import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './apps/web/e2e',
  timeout: 60000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
  },
  webServer: {
    command: 'docker compose up --build',
    url: 'http://localhost:3000',
    timeout: 180000,
    reuseExistingServer: false,
  },
});
