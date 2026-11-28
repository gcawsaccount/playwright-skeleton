require('dotenv').config({ quiet: true });

/**
 * Central place for environment-specific settings.
 * Select with ENV=staging npx playwright test  (default: qa)
 * Secrets (passwords, tokens) come from environment variables / GitHub Secrets, never from code.
 */
const environments = {
  qa: { baseURL: 'https://www.saucedemo.com' },
  staging: { baseURL: 'https://staging.example.com' },
  prod: { baseURL: 'https://www.example.com' },
};

const envName = process.env.ENV || 'qa';
const selected = environments[envName];

if (!selected) {
  throw new Error(
    `Unknown ENV "${envName}". Valid values: ${Object.keys(environments).join(', ')}`
  );
}

module.exports = {
  envName,
  baseURL: process.env.BASE_URL || selected.baseURL,
  credentials: {
    standardUser: {
      username: process.env.STANDARD_USER || 'standard_user',
      password: process.env.STANDARD_PASSWORD || 'secret_sauce',
    },
  },
};
