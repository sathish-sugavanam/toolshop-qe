import { Locator, Page, expect } from '@playwright/test';

/** Selectors use the app's stable data-test attributes only. */
const dt = (page: Page, id: string) => page.locator(`[data-test="${id}"]`);

export class Toasts {
  constructor(private page: Page) {}
  get all(): Locator {
    return this.page.locator('#toast-container .toast, [role="alert"]');
  }
  /** Waits for the first toast to appear, then returns its text. */
  async firstText(): Promise<string> {
    await this.all.first().waitFor({ state: 'visible' });
    return (await this.all.first().innerText()).trim();
  }
  async texts(): Promise<string[]> {
    return (await this.all.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }
}

export class NavBar {
  constructor(private page: Page) {}
  link = (id: string) => dt(this.page, id);
  get userMenu() { return dt(this.page, 'nav-user-menu'); }
  get cartCount() { return dt(this.page, 'cart-quantity'); }
  async labels(): Promise<string[]> {
    const items = this.page.locator('nav [data-test^="nav-"]');
    return (await items.allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }
}

export class LoginPage {
  constructor(private page: Page) {}
  async open() { await this.page.goto('/#/auth/login'); }
  async login(email: string, password: string) {
    await dt(this.page, 'email').fill(email);
    await dt(this.page, 'password').fill(password);
    await dt(this.page, 'login-submit').click();
  }
  get error() { return dt(this.page, 'login-error'); }
}

export class HomePage {
  constructor(private page: Page) {}
  async open() { await this.page.goto('/#/'); await expect(dt(this.page, 'product-name').first()).toBeVisible(); }
  async search(term: string) {
    await dt(this.page, 'search-query').fill(term);
    await dt(this.page, 'search-submit').click();
  }
  async sortBy(label: string) { await dt(this.page, 'sort').selectOption({ label }); }
  get resultCount() { return dt(this.page, 'search-result-count'); }
  get sortLabel() { return dt(this.page, 'filters').locator('label').first(); }
  get searchButton() { return dt(this.page, 'search-submit'); }
  get productNames() { return dt(this.page, 'product-name'); }
  get productPrices() { return dt(this.page, 'product-price'); }
  async prices(): Promise<number[]> {
    const raw = await this.productPrices.allInnerTexts();
    return raw.map((t) => Number(t.replace(/[^0-9.]/g, '')));
  }
}

export class ProductPage {
  constructor(private page: Page) {}
  async open(id: number) { await this.page.goto(`/#/product/${id}`); await expect(dt(this.page, 'product-name')).toBeVisible(); }
  get quantity() { return dt(this.page, 'quantity'); }
  async increase() { await dt(this.page, 'increase-quantity').click(); }
  async setQuantity(n: number) { await this.quantity.fill(String(n)); }
  async addToCart() { await dt(this.page, 'add-to-cart').click(); }
  /** Clicks and waits for the favorites API call to finish. */
  async addToFavorites() {
    const done = this.page.waitForResponse((r) => r.url().includes('/favorites') && r.request().method() === 'POST');
    await dt(this.page, 'add-to-favorites').click();
    await done;
  }
  get unitPrice() { return dt(this.page, 'unit-price'); }
}

export class CheckoutPage {
  constructor(private page: Page) {}
  async open() { await this.page.goto('/#/checkout'); }
  get cartTotal() { return dt(this.page, 'cart-total'); }
  get linePrice() { return dt(this.page, 'line-price').first(); }
  get lineQuantity() { return dt(this.page, 'product-quantity').first(); }
  async proceed(step: 1 | 2 | 3) { await dt(this.page, `proceed-${step}`).click(); }
  field = (name: 'address' | 'city' | 'state' | 'country' | 'postcode') => dt(this.page, name);
  get paymentMethod() { return dt(this.page, 'payment-method'); }
  async paymentOptions(): Promise<string[]> {
    return (await this.paymentMethod.locator('option').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
  }
  async payWith(method: string) {
    await this.paymentMethod.selectOption({ label: method });
    await dt(this.page, 'account-name').fill('Qe Tester');
    await dt(this.page, 'account-number').fill('1234567890');
  }
  async confirm() { await dt(this.page, 'finish').click(); }
  get success() { return this.page.getByText(/payment was successful/i); }
}

export class AccountPages {
  constructor(private page: Page) {}
  async openProfile() { await this.page.goto('/#/account/profile'); await expect(dt(this.page, 'first-name')).toBeVisible(); }
  profileField = (name: 'first-name' | 'last-name' | 'city' | 'address') => dt(this.page, name);
  async openInvoices() { await this.page.goto('/#/account/invoices'); }
  get invoiceRows() { return this.page.locator('table tbody tr'); }
}

export class ContactPage {
  constructor(private page: Page) {}
  async open() { await this.page.goto('/#/contact'); }
  async send(subjectLabel: string, message: string) {
    await dt(this.page, 'first-name').fill('Qe');
    await dt(this.page, 'last-name').fill('Tester');
    await dt(this.page, 'email').fill('qe.contact@example.com');
    await dt(this.page, 'subject').selectOption({ label: subjectLabel });
    await dt(this.page, 'message').fill(message);
    await dt(this.page, 'contact-submit').click();
  }
  get alert() { return dt(this.page, 'contact-success').or(this.page.locator('.alert-success')); }
  get subjectOptions() { return dt(this.page, 'subject').locator('option'); }
}
