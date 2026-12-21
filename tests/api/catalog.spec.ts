import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';

type Product = { id: number; name: string; price: number; stock?: number };
type Page<T> = { data: T[]; total: number; per_page: number; last_page: number; current_page: number };

test.describe('Catalog: browse and pagination', () => {
  test('Verify the product list returns the first page with pagination metadata', async ({ request }) => {
    const res = await request.get('products');
    expect(res.status()).toBe(200);
    const body = (await res.json()) as Page<Product>;
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.length).toBeLessThanOrEqual(body.per_page);
    expect(body.total).toBeGreaterThan(0);
  });

  test('Verify page 2 returns different products than page 1', async ({ request }) => {
    const p1 = (await (await request.get('products?page=1')).json()) as Page<Product>;
    const p2 = (await (await request.get('products?page=2')).json()) as Page<Product>;
    const ids1 = new Set(p1.data.map((p) => p.id));
    expect(p2.data.some((p) => ids1.has(p.id))).toBe(false);
  });

  test('Verify a page beyond the last page returns an empty list', async ({ request }) => {
    const body = (await (await request.get('products?page=9999')).json()) as Page<Product>;
    expect(body.data).toHaveLength(0);
  });

  test('Verify a single product can be fetched with its price', async ({ request }) => {
    const res = await request.get('products/1');
    expect(res.status()).toBe(200);
    expect((await res.json()).price).toBeGreaterThan(0);
  });

  for (const id of ['0', 'abc', '99999']) {
    test(`Verify fetching product id "${id}" returns 404`, async ({ request }) => {
      expect((await request.get(`products/${id}`)).status()).toBe(404);
    });
  }

  test('Verify related products are returned for a product', async ({ request }) => {
    const res = await request.get('products/1/related');
    expect(res.status()).toBe(200);
  });
});

test.describe('Catalog: sort, filter, search', () => {
  const prices = async (request: import('@playwright/test').APIRequestContext, q: string) =>
    ((await (await request.get(q)).json()) as Page<Product>).data.map((p) => p.price);
  const names = async (request: import('@playwright/test').APIRequestContext, q: string) =>
    ((await (await request.get(q)).json()) as Page<Product>).data.map((p) => p.name);

  test('Verify sorting by price ascending returns lowest price first', async ({ request }) => {
    const p = await prices(request, 'products?sort=price,asc');
    expect(p).toEqual([...p].sort((a, b) => a - b));
  });

  test('Verify sorting by price descending returns highest price first', async ({ request }) => {
    const p = await prices(request, 'products?sort=price,desc');
    expect(p).toEqual([...p].sort((a, b) => b - a));
  });

  test('Verify sorting by name ascending returns A to Z', async ({ request }) => {
    const n = await names(request, 'products?sort=name,asc');
    expect(n).toEqual([...n].sort());
  });

  test('Verify sorting by name descending returns Z to A', async ({ request }) => {
    const n = await names(request, 'products?sort=name,desc');
    expect(n).toEqual([...n].sort().reverse());
  });

  test('Verify the price range filter only returns products inside the range (boundaries inclusive)', async ({ request }) => {
    const p = await prices(request, 'products?between=price,10,20');
    expect(p.length).toBeGreaterThan(0);
    expect(p.every((x) => x >= 10 && x <= 20)).toBe(true);
  });

  test('Verify a price range with no products returns an empty list', async ({ request }) => {
    const body = (await (await request.get('products?between=price,900,999')).json()) as Page<Product>;
    expect(body.total).toBe(0);
  });

  test('Verify searching "hammer" returns only hammer products', async ({ request }) => {
    const body = (await (await request.get('products/search?q=hammer')).json()) as Page<Product>;
    expect(body.total).toBeGreaterThan(0);
    expect(body.data.every((p) => /hammer/i.test(p.name))).toBe(true);
  });

  test('Verify search is case insensitive', async ({ request }) => {
    const lower = (await (await request.get('products/search?q=hammer')).json()) as Page<Product>;
    const upper = (await (await request.get('products/search?q=HAMMER')).json()) as Page<Product>;
    expect(upper.total).toBe(lower.total);
  });

  test('Verify searching for a non-existing term returns no results', async ({ request }) => {
    const body = (await (await request.get('products/search?q=zzzzzzzz')).json()) as Page<Product>;
    expect(body.total).toBe(0);
  });

  test('[BUG-032] Verify a search containing a quote does not cause a server error', KNOWN_BUG, async ({ request }) => {
    const res = await request.get(`products/search?q=${encodeURIComponent("' OR 1=1 --")}`);
    expect(res.status()).toBeLessThan(500);
  });

  test('Verify the rental filter only returns rental products', async ({ request }) => {
    const body = (await (await request.get('products?is_rental=true')).json()) as Page<Product & { is_rental: number }>;
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data.every((p) => Boolean(p.is_rental))).toBe(true);
  });
});

test.describe('Catalog: reference data', () => {
  test('Verify brands are listed', async ({ request }) => {
    const res = await request.get('brands');
    expect(res.status()).toBe(200);
    expect((await res.json()).length).toBeGreaterThan(0);
  });

  test('Verify the category tree is returned with sub categories', async ({ request }) => {
    const res = await request.get('categories/tree');
    expect(res.status()).toBe(200);
    expect((await res.json()).length).toBeGreaterThan(0);
  });

  test('Verify product images are listed', async ({ request }) => {
    expect((await request.get('images')).status()).toBe(200);
  });

  test('[BUG-019] Verify public product responses do not expose internal stock levels', KNOWN_BUG, async ({ request }) => {
    const body = (await (await request.get('products/1')).json()) as Product;
    expect(body).not.toHaveProperty('stock');
  });
});
