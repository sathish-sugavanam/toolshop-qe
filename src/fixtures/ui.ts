import { test as base, expect } from '@playwright/test';
import { Session, createUser, restoreStock, stockOf } from '../api/client';
import {
  AccountPages, CheckoutPage, ContactPage, HomePage, LoginPage, NavBar, ProductPage, Toasts,
} from '../pages/pages';

const API = `${process.env.BASE_URL ?? 'https://d24o8yvulo0n9g.cloudfront.net'}/api/`;

type Fixtures = {
  /** Fresh customer created through the API (fast, isolated setup). */
  customer: Session;
  home: HomePage;
  product: ProductPage;
  checkout: CheckoutPage;
  loginPage: LoginPage;
  account: AccountPages;
  contact: ContactPage;
  nav: NavBar;
  toasts: Toasts;
  /** Logs the fresh customer in through the UI. */
  loggedIn: Session;
};

type WorkerFixtures = {
  /** In-stock catalog product used for UI purchases; its stock is restored when the worker ends. */
  shopProduct: { id: number; name: string; price: number };
};

export const SHOP_PRODUCT = { id: 5, name: 'Slip Joint Pliers', price: 9.17 };

export const test = base.extend<Fixtures, WorkerFixtures>({
  shopProduct: [
    async ({ playwright }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: API });
      const before = await stockOf(ctx, SHOP_PRODUCT.id);
      await use(SHOP_PRODUCT);
      await restoreStock(ctx, SHOP_PRODUCT.id, SHOP_PRODUCT.price, before);
      await ctx.dispose();
    },
    { scope: 'worker' },
  ],
  customer: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({ baseURL: API });
    await use(await createUser(ctx));
    await ctx.dispose();
  },
  home: async ({ page }, use) => use(new HomePage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  account: async ({ page }, use) => use(new AccountPages(page)),
  contact: async ({ page }, use) => use(new ContactPage(page)),
  nav: async ({ page }, use) => use(new NavBar(page)),
  toasts: async ({ page }, use) => use(new Toasts(page)),
  loggedIn: async ({ customer, loginPage, page }, use) => {
    await loginPage.open();
    await loginPage.login(customer.user.email, customer.user.password);
    await expect(page).toHaveURL(/#\/account/);
    await use(customer);
  },
});

export { expect };
export const KNOWN_BUG = { tag: '@known-bug' };
