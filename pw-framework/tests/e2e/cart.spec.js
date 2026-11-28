const { test, expect } = require('../../fixtures/test.fixture');
const users = require('../../test-data/users.json');

// Already authenticated through storageState (see playwright.config.js)
test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.open();
  });

  test('adding products updates the cart badge @smoke', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(users.products[0]);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.addToCart(users.products[1]);
    await expect(inventoryPage.header.cartBadge).toHaveText('2');
  });

  test('removing a product clears the cart badge @regression', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(users.products[0]);
    await inventoryPage.removeFromCart(users.products[0]);
    await expect(inventoryPage.header.cartBadge).toBeHidden();
  });

  test('user can log out @regression', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.header.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
