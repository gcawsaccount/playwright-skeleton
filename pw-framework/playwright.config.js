// @ts-check
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
const env = require('./config/env.config');

const STORAGE_STATE = path.join(__dirname, '.auth', 'user.json');
const isCI = !!process.env.CI;

module.exports = defineConfig({
  testDir: './tests',
  outputDir: 'test-results',

  /* Run tests in files in parallel; tests must be independent */
  fullyParallel: true,
  forbidOnly: isCI, // fail CI if someone leaves test.only
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },

  /* Blob reporter in CI so shards can be merged into one HTML report */
  reporter: isCI
    ? [['blob'], ['github']]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: env.baseURL,
    testIdAttribute: 'data-test', // matches the demo app; change per project
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    /* 1. Logs in once and saves the session to .auth/user.json */
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
    },

    /* 2. Browsers reuse the saved session -> no UI login in every test */
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
  ],
});
