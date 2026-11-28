/**
 * BasePage: behaviour shared by every page object.
 * Keep it thin. Do not wrap every Playwright call; Playwright already auto-waits.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /** Subclasses set their relative path, e.g. '/inventory.html' */
  get path() {
    return '/';
  }

  async open() {
    await this.page.goto(this.path);
  }

  async currentUrl() {
    return this.page.url();
  }
}

module.exports = { BasePage };
