const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    // Locators are defined once, in one place. Prefer role / test-id / label locators over CSS/XPath.
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  get path() {
    return '/';
  }

  /** Business action: no assertions inside, tests own the assertions */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Reusable, intention-revealing assertion helper */
  async expectError(text) {
    await expect(this.errorMessage).toContainText(text);
  }
}

module.exports = { LoginPage };
