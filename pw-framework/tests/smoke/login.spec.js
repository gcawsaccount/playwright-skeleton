const { test, expect } = require('../../fixtures/test.fixture');
const users = require('../../test-data/users.json');
const { credentials } = require('../../config/env.config');

// Login tests must start logged OUT, so override the shared storage state.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test('valid user can log in @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(
      credentials.standardUser.username,
      credentials.standardUser.password
    );
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('locked out user sees an error @regression', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await loginPage.expectError('locked out');
  });

  test('invalid credentials show an error @regression', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.login(users.invalid.username, users.invalid.password);
    await loginPage.expectError('do not match');
  });
});
