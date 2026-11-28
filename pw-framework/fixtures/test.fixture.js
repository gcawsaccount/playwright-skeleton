const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');

/**
 * Custom fixtures: page objects are created lazily and injected into tests.
 * Tests import { test, expect } from here instead of '@playwright/test'.
 * Benefit: no `new LoginPage(page)` boilerplate, and setup/teardown lives in one place.
 */
const test = base.test.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});

module.exports = { test, expect: base.expect };
