import { defineConfig } from '@playwright/test';

import { getLocalApi } from './tests/api/support/local-api';

const { origin, port } = getLocalApi();

const config = defineConfig({
  testDir: './tests/api',
  outputDir: './test-results/api',
  forbidOnly: true,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'test-results/report/api' }]],
  webServer: {
    command: `poetry run uvicorn app.main:app --port ${port}`,
    cwd: '../api',
    url: `${origin}/api/v1/health`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
});

export default config;
