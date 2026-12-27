import { defineConfig, devices } from '@playwright/test';

import { getStoragePath, TEST_ROLES } from './tests/e2e/support/roles';

const BASE_URL = 'http://localhost:3741';
const CHROME = { ...devices['Desktop Chrome'], channel: 'chrome' };

const config = defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results/e2e',
  forbidOnly: true,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'test-results/report/e2e' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: 'auth.setup.ts', use: CHROME },
    { name: 'data', testMatch: 'data.setup.ts', dependencies: ['setup'], use: CHROME },
    ...TEST_ROLES.map((role) => ({
      name: role,
      testDir: `./tests/e2e/${role}`,
      dependencies: ['data'],
      use: { ...CHROME, storageState: getStoragePath(role) },
    })),
  ],
  webServer: {
    command: 'npm run dev -- --port 3741',
    url: `${BASE_URL}/sign-in`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});

export default config;
