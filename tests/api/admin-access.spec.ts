import { APIRequestContext } from '@playwright/test';
import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { bearer } from '../../src/api/client';
import { randomUUID } from 'node:crypto';

const uniq = () => randomUUID().slice(0, 8);

async function adminBrand(request: APIRequestContext, adminToken: string) {
  const s = `qe-${uniq()}`;
  const res = await request.post('brands', { headers: bearer(adminToken), data: { name: s, slug: s } });
  expect(res.status()).toBe(201);
  return (await res.json()).id as number;
}

async function adminProduct(request: APIRequestContext, adminToken: string) {
  const res = await request.post('products', {
    headers: bearer(adminToken),
    data: {
      name: `qe-${uniq()}`, description: 'qe temporary product', price: 9.99, category_id: 1, brand_id: 1,
      product_image_id: 1, is_location_offer: 0, is_rental: 0, co2_rating: 'A',
    },
  });
  expect(res.status()).toBe(201);
  return (await res.json()).id as number;
}

test.describe('Admin functions: brands', () => {
  test('Verify an admin can create and delete a brand', async ({ request, adminToken }) => {
    const id = await adminBrand(request, adminToken);
    expect((await request.get(`brands/${id}`)).status()).toBe(200);
    expect((await request.delete(`brands/${id}`, { headers: bearer(adminToken) })).status()).toBe(204);
  });

  test('[BUG-009] Verify an anonymous caller cannot delete a brand', KNOWN_BUG, async ({ request, adminToken }) => {
    const id = await adminBrand(request, adminToken);
    const res = await request.delete(`brands/${id}`);
    expect([401, 403]).toContain(res.status());
    await request.delete(`brands/${id}`, { headers: bearer(adminToken) }); // cleanup (no-op if already gone)
  });

  test('[BUG-010] Verify an anonymous caller cannot create a brand', KNOWN_BUG, async ({ request, adminToken }) => {
    const s = `qe-anon-${uniq()}`;
    const res = await request.post('brands', { data: { name: s, slug: s } });
    if (res.status() === 201) await request.delete(`brands/${(await res.json()).id}`, { headers: bearer(adminToken) });
    expect([401, 403]).toContain(res.status());
  });
});

test.describe('Admin functions: products', () => {
  test('Verify an admin can create, update and delete a product', async ({ request, adminToken }) => {
    const id = await adminProduct(request, adminToken);
    const upd = await request.put(`products/${id}`, {
      headers: bearer(adminToken),
      data: { name: `qe-upd-${uniq()}`, description: 'x', price: 11.5, category_id: 1, brand_id: 1, product_image_id: 1, is_location_offer: 0, is_rental: 0, co2_rating: 'B' },
    });
    expect(upd.status()).toBe(200);
    expect((await (await request.get(`products/${id}`)).json()).price).toBe(11.5);
    expect((await request.delete(`products/${id}`, { headers: bearer(adminToken) })).status()).toBe(204);
  });

  test('[BUG-011] Verify a customer cannot delete a product', KNOWN_BUG, async ({ request, adminToken, customer }) => {
    const id = await adminProduct(request, adminToken);
    const res = await request.delete(`products/${id}`, { headers: bearer(customer.token) });
    const stillThere = (await request.get(`products/${id}`)).status() === 200;
    await request.delete(`products/${id}`, { headers: bearer(adminToken) });
    expect([401, 403]).toContain(res.status());
    expect(stillThere, 'product must survive a customer delete attempt').toBe(true);
  });

  test('[BUG-012] Verify a customer cannot change a product price', KNOWN_BUG, async ({ request, adminToken, customer }) => {
    const id = await adminProduct(request, adminToken);
    const res = await request.put(`products/${id}`, {
      headers: bearer(customer.token),
      data: { name: 'qe-cheap', description: 'x', price: 0.01, category_id: 1, brand_id: 1, product_image_id: 1, is_location_offer: 0, is_rental: 0 },
    });
    const price = (await (await request.get(`products/${id}`)).json()).price;
    await request.delete(`products/${id}`, { headers: bearer(adminToken) });
    expect([401, 403]).toContain(res.status());
    expect(price).toBe(9.99);
  });

  test('[BUG-013] Verify a wrong-role delete returns 403 Forbidden (not 401 Unauthorized)', KNOWN_BUG, async ({ request, adminToken, customer }) => {
    const id = await adminProduct(request, adminToken);
    const res = await request.delete(`products/${id}`, { headers: bearer(customer.token) });
    await request.delete(`products/${id}`, { headers: bearer(adminToken) });
    expect(res.status()).toBe(403);
  });

  test('Verify creating a product with a missing required field returns 422', async ({ request, adminToken }) => {
    const res = await request.post('products', { headers: bearer(adminToken), data: { name: 'qe-incomplete' } });
    expect(res.status()).toBe(422);
  });

  test('[BUG-034] Verify a product cannot be created with a negative price', KNOWN_BUG, async ({ request, adminToken }) => {
    const res = await request.post('products', {
      headers: bearer(adminToken),
      data: { name: `qe-neg-${uniq()}`, description: 'x', price: -5, category_id: 1, brand_id: 1, product_image_id: 1, is_location_offer: 0, is_rental: 0, co2_rating: 'A' },
    });
    if (res.status() === 201) await request.delete(`products/${(await res.json()).id}`, { headers: bearer(adminToken) });
    expect(res.status()).toBe(422);
  });
});

test.describe('Admin functions: reports', () => {
  test('Verify an admin can read the sales report', async ({ request, adminToken }) => {
    expect((await request.get('reports/total-sales-of-years', { headers: bearer(adminToken) })).status()).toBe(200);
  });

  test('[BUG-020] Verify an anonymous caller cannot read sales reports', KNOWN_BUG, async ({ request }) => {
    expect([401, 403]).toContain((await request.get('reports/total-sales-of-years')).status());
  });

  test('[BUG-020] Verify a customer cannot read sales reports', KNOWN_BUG, async ({ request, customer }) => {
    const res = await request.get('reports/top10-purchased-products', { headers: bearer(customer.token) });
    expect([401, 403]).toContain(res.status());
  });
});
