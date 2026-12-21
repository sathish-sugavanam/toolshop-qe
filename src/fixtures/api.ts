import { test as base } from '@playwright/test';
import { SEEDED } from '../data/accounts';
import { Session, TempProduct, createTempProduct, createUser, deleteProduct, tokenFor } from '../api/client';

const API = `${process.env.BASE_URL ?? 'https://d24o8yvulo0n9g.cloudfront.net'}/api/`;

type Fixtures = {
  /** Fresh, isolated customer (registered for this test). */
  customer: Session;
  /** A second fresh customer, used for cross-user access checks. */
  otherCustomer: Session;
};

type WorkerFixtures = {
  adminToken: string;
  seededCustomerToken: string;
  /** Admin-created throwaway product, removed after the worker finishes. */
  testProduct: TempProduct;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
  adminToken: [
    async ({ playwright }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: API });
      await use(await tokenFor(ctx, SEEDED.admin.email, SEEDED.admin.password));
      await ctx.dispose();
    },
    { scope: 'worker' },
  ],
  seededCustomerToken: [
    async ({ playwright }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: API });
      await use(await tokenFor(ctx, SEEDED.customer.email, SEEDED.customer.password));
      await ctx.dispose();
    },
    { scope: 'worker' },
  ],
  testProduct: [
    async ({ playwright, adminToken }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: API });
      const product = await createTempProduct(ctx, adminToken);
      await use(product);
      await deleteProduct(ctx, adminToken, product.id);
      await ctx.dispose();
    },
    { scope: 'worker' },
  ],
  customer: async ({ request }, use) => use(await createUser(request)),
  otherCustomer: async ({ request }, use) => use(await createUser(request)),
});

export { expect } from '@playwright/test';
export const KNOWN_BUG = { tag: '@known-bug' };
