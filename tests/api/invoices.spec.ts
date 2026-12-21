import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { bearer, buildInvoice } from '../../src/api/client';

test.describe('Invoices and checkout', () => {
  test('Verify an invoice can be created with correct line totals and is returned with an invoice number', async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const res = await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 2, unit_price: p.price }]),
    });
    expect(res.status()).toBe(201);
    const inv = await res.json();
    expect(inv.invoice_number).toMatch(/^INV-/);
    expect(inv.total).toBeCloseTo(p.price * 2, 2);
  });

  test('Verify an anonymous caller cannot create an invoice', async ({ request, testProduct }) => {
    const p = testProduct;
    const res = await request.post('invoices', { data: buildInvoice(1, [{ product_id: p.id, quantity: 1, unit_price: p.price }]) });
    expect(res.status()).toBe(401);
  });

  test('Verify a customer sees their own invoice in the invoice list', async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const created = await (await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 1, unit_price: p.price }]),
    })).json();
    const list = await (await request.get('invoices', { headers: bearer(customer.token) })).json();
    expect(list.data.map((i: { id: number }) => i.id)).toContain(created.id);
  });

  test('Verify the invoice detail shows address, billing fields and line items', async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const created = await (await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 3, unit_price: p.price }]),
    })).json();
    const detail = await (await request.get(`invoices/${created.id}`, { headers: bearer(customer.token) })).json();
    expect(detail.billing_address).toBe('1 Test Street');
    expect(detail.billing_city).toBe('Vienna');
    expect(detail.invoicelines[0].quantity).toBe(3);
  });

  test('[BUG-006] Verify the invoice list contains only the caller\'s own invoices', KNOWN_BUG, async ({ request, customer, testProduct }) => {
    const p = testProduct;
    await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 1, unit_price: p.price }]),
    });
    const list = await (await request.get('invoices', { headers: bearer(customer.token) })).json();
    const owners = new Set(list.data.map((i: { user_id: number }) => i.user_id));
    expect([...owners], 'invoice owners seen by a fresh customer').toEqual([customer.id]);
  });

  test('[BUG-006] Verify an anonymous caller cannot list invoices', KNOWN_BUG, async ({ request }) => {
    expect([401, 403]).toContain((await request.get('invoices')).status());
  });

  test('[BUG-007] Verify a customer cannot read another customer\'s invoice by id', KNOWN_BUG, async ({ request, customer, otherCustomer, testProduct }) => {
    const p = testProduct;
    const theirs = await (await request.post('invoices', {
      headers: bearer(otherCustomer.token),
      data: buildInvoice(otherCustomer.id, [{ product_id: p.id, quantity: 1, unit_price: p.price }]),
    })).json();
    const res = await request.get(`invoices/${theirs.id}`, { headers: bearer(customer.token) });
    expect([401, 403, 404]).toContain(res.status());
  });

  test('[BUG-014] Verify the server rejects an invoice whose unit price differs from the catalog price', KNOWN_BUG, async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const res = await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 2, unit_price: 0.01 }]),
    });
    expect(res.status()).toBe(422);
  });

  test('[BUG-015] Verify the server rejects an invoice whose total does not equal the sum of its lines', KNOWN_BUG, async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const res = await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: 2, unit_price: p.price }], { total: 1.0 }),
    });
    expect(res.status()).toBe(422);
  });

  test('[BUG-016] Verify an invoice line with a negative quantity is rejected', KNOWN_BUG, async ({ request, customer, testProduct }) => {
    const p = testProduct;
    const res = await request.post('invoices', {
      headers: bearer(customer.token),
      data: buildInvoice(customer.id, [{ product_id: p.id, quantity: -3, unit_price: p.price }]),
    });
    expect(res.status()).toBe(422);
  });

  test('[BUG-017] Verify an invoice without items is rejected with 422, not a 500 stack trace', KNOWN_BUG, async ({ request, customer }) => {
    const res = await request.post('invoices', { headers: bearer(customer.token), data: buildInvoice(customer.id, []) });
    expect(res.status()).toBe(422);
  });
});

test.describe('Payment check', () => {
  for (const method of ['credit-card', 'bank-transfer', 'cash-on-delivery', 'buy-now-pay-later', 'gift-card']) {
    test(`Verify payment method "${method}" is accepted`, async ({ request }) => {
      const res = await request.post('payment/check', { data: { method, account_name: 'Qe Tester', account_number: '1234567890' } });
      expect(res.status()).toBe(200);
    });
  }

  test('[BUG-018] Verify an unknown payment method is rejected', KNOWN_BUG, async ({ request }) => {
    const res = await request.post('payment/check', { data: { method: 'bogus-pay', account_name: 'Qe', account_number: '1' } });
    expect(res.status()).toBeGreaterThanOrEqual(400);
  });
});
