import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { NewUser, buildUser } from '../data/accounts';

export const bearer = (token?: string): Record<string, string> => (token ? { Authorization: `Bearer ${token}` } : {});

export async function login(api: APIRequestContext, email: string, password: string): Promise<APIResponse> {
  return api.post('users/login', { data: { email, password } });
}

export async function tokenFor(api: APIRequestContext, email: string, password: string): Promise<string> {
  const res = await login(api, email, password);
  expect(res.status(), `login as ${email}`).toBe(200);
  return (await res.json()).access_token;
}

export interface Session {
  user: NewUser;
  id: number;
  token: string;
}

/** Registers a brand new customer and logs in. Never touches seeded accounts. */
export async function createUser(api: APIRequestContext, overrides: Partial<NewUser> = {}): Promise<Session> {
  const user = buildUser(overrides);
  const reg = await api.post('users/register', { data: user });
  expect(reg.status(), 'register').toBe(201);
  const token = await tokenFor(api, user.email, user.password);
  const me = await api.get('users/me', { headers: bearer(token) });
  return { user, id: (await me.json()).id, token };
}

export interface InvoiceLine {
  product_id: number;
  quantity: number;
  unit_price: number;
}

export function buildInvoice(userId: number, items: InvoiceLine[], overrides: Record<string, unknown> = {}) {
  const total = Math.round(items.reduce((s, i) => s + i.quantity * i.unit_price, 0) * 100) / 100;
  return {
    user_id: userId,
    billing_address: '1 Test Street',
    billing_city: 'Vienna',
    billing_state: 'Vienna',
    billing_country: 'AT',
    billing_postcode: '1010',
    total,
    payment_method: 'credit-card',
    payment_account_name: 'Qe Tester',
    payment_account_number: '1111-2222-3333-4444',
    invoice_items: items,
    ...overrides,
  };
}

export async function firstProduct(api: APIRequestContext) {
  const res = await api.get('products/1');
  expect(res.status()).toBe(200);
  return res.json() as Promise<{ id: number; name: string; price: number }>;
}

export interface TempProduct {
  id: number;
  name: string;
  price: number;
}

/**
 * Returns the shared QE test product, creating it once if missing. Purchase tests use it so they never consume
 * stock of real catalog items. It is never deleted: the API refuses (409) to delete a product that has invoices.
 */
export async function createTempProduct(api: APIRequestContext, adminToken: string): Promise<TempProduct> {
  const found = await api.get('products/search?q=QE Shared Test Product');
  if (found.ok()) {
    const hit = (await found.json()).data?.find((p: { name: string }) => p.name === 'QE Shared Test Product');
    if (hit) return { id: hit.id, name: hit.name, price: hit.price };
  }
  const name = 'QE Shared Test Product';
  const price = 20;
  const res = await api.post('products', {
    headers: bearer(adminToken),
    data: {
      name, description: 'Temporary product created by the QE test suite.', price, category_id: 1, brand_id: 1,
      product_image_id: 1, is_location_offer: 0, is_rental: 0, co2_rating: 'A',
    },
  });
  expect(res.status(), 'create temp product').toBe(201);
  return { id: (await res.json()).id, name, price };
}

/**
 * Best-effort stock repair for shared catalog items that a UI purchase consumed.
 * Uses a negative-quantity invoice for a throwaway user (works while BUG-016 exists).
 */
export async function restoreStock(api: APIRequestContext, productId: number, price: number, target: number) {
  const current = (await (await api.get(`products/${productId}`)).json()).stock as number;
  const delta = target - current;
  if (delta <= 0) return;
  const { id, token } = await createUser(api);
  await api.post('invoices', {
    headers: bearer(token),
    data: buildInvoice(id, [{ product_id: productId, quantity: -delta, unit_price: price }]),
  });
}

export async function stockOf(api: APIRequestContext, productId: number): Promise<number> {
  return (await (await api.get(`products/${productId}`)).json()).stock as number;
}

export async function deleteProduct(api: APIRequestContext, adminToken: string, id: number) {
  await api.delete(`products/${id}`, { headers: bearer(adminToken) });
}

export function decodeJwt(token: string): { iat: number; exp: number; sub: string; role?: string } {
  return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString());
}
