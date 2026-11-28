const { BasePage } = require('./BasePage');
const { HeaderComponent } = require('../components/HeaderComponent');

class InventoryPage extends BasePage {
  constructor(page) {
    super(page);
    this.header = new HeaderComponent(page); // composition: reusable component
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }

  get path() {
    return '/inventory.html';
  }

  /** Convert a product name to the app's data-test slug */
  _slug(productName) {
    return productName.toLowerCase().replace(/\s+/g, '-');
  }

  async addToCart(productName) {
    await this.page.getByTestId(`add-to-cart-${this._slug(productName)}`).click();
  }

  async removeFromCart(productName) {
    await this.page.getByTestId(`remove-${this._slug(productName)}`).click();
  }
}

module.exports = { InventoryPage };
