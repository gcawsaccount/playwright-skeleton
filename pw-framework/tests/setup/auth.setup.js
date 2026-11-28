const path = require('path');
const { test: setup, expect } = require('../../fixtures/test.fixture');
const { credentials } = require('../../config/env.config');

const authFile = path.join(__dirname, '..', '..', '.auth', 'user.json');

/**
 * Runs ONCE before the browser projects. Logs in via the UI and stores
 * cookies/localStorage so every other test starts already authenticated.
 * (If your app has a login API, call it with `request` here; it is faster.)
 */
setup('authenticate standard user', async ({ loginPage, inventoryPage, page }) => {
  await loginPage.open();
  await loginPage.login(
    credentials.standardUser.username,
    credentials.standardUser.password
  );
  await expect(inventoryPage.title).toHaveText('Products');
  await page.context().storageState({ path: authFile });
});
