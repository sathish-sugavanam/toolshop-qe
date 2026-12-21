import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { bearer } from '../../src/api/client';

test.describe('Favorites', () => {
  test('Verify a customer can add a product to favorites and see it in their list', async ({ request, customer }) => {
    const add = await request.post('favorites', { headers: bearer(customer.token), data: { product_id: 1 } });
    expect(add.status()).toBe(201);
    const list = await (await request.get('favorites', { headers: bearer(customer.token) })).json();
    expect(list.map((f: { product_id: number }) => f.product_id)).toContain(1);
  });

  test('Verify adding the same product twice to favorites is rejected', async ({ request, customer }) => {
    await request.post('favorites', { headers: bearer(customer.token), data: { product_id: 1 } });
    const again = await request.post('favorites', { headers: bearer(customer.token), data: { product_id: 1 } });
    expect(again.status()).toBeGreaterThanOrEqual(400);
  });

  test('Verify a customer can remove a favorite', async ({ request, customer }) => {
    const fav = await (await request.post('favorites', { headers: bearer(customer.token), data: { product_id: 2 } })).json();
    expect((await request.delete(`favorites/${fav.id}`, { headers: bearer(customer.token) })).status()).toBe(204);
  });

  test('Verify favorites require authentication', async ({ request }) => {
    expect((await request.get('favorites')).status()).toBe(401);
  });

  test('[BUG-033] Verify a customer cannot read or delete another customer\'s favorite', KNOWN_BUG, async ({ request, customer, otherCustomer }) => {
    const fav = await (await request.post('favorites', { headers: bearer(otherCustomer.token), data: { product_id: 3 } })).json();
    const read = await request.get(`favorites/${fav.id}`, { headers: bearer(customer.token) });
    const del = await request.delete(`favorites/${fav.id}`, { headers: bearer(customer.token) });
    expect([403, 404, 401]).toContain(read.status());
    expect([403, 404, 401]).toContain(del.status());
  });
});

test.describe('Contact form', () => {
  const valid = { name: 'Qe Tester', email: 'qe.contact@example.com', subject: 'website', message: 'Hello, this is a valid contact message.' };

  test('Verify a guest can send a contact message', async ({ request }) => {
    const res = await request.post('messages', { data: valid });
    expect(res.status()).toBe(200);
    expect((await res.json()).id).toBeGreaterThan(0);
  });

  test('Verify the subject is mandatory', async ({ request }) => {
    const res = await request.post('messages', { data: { ...valid, subject: undefined } });
    expect(res.status()).toBe(422);
  });

  test('Verify the message is mandatory', async ({ request }) => {
    const res = await request.post('messages', { data: { ...valid, message: undefined } });
    expect(res.status()).toBe(422);
  });

  test('Verify a message of exactly 250 characters is accepted (boundary)', async ({ request }) => {
    expect((await request.post('messages', { data: { ...valid, message: 'x'.repeat(250) } })).status()).toBe(200);
  });

  test('Verify a message of 251 characters is rejected (boundary)', async ({ request }) => {
    expect((await request.post('messages', { data: { ...valid, message: 'x'.repeat(251) } })).status()).toBe(422);
  });

  test('[BUG-028] Verify an invalid email address is rejected', KNOWN_BUG, async ({ request }) => {
    expect((await request.post('messages', { data: { ...valid, email: 'zzz' } })).status()).toBe(422);
  });

  test('Verify a customer cannot list other people\'s messages (admin inbox)', async ({ request, customer }) => {
    const res = await request.get('messages', { headers: bearer(customer.token) });
    expect(res.status()).toBe(200);
    expect((await res.json()).data).toHaveLength(0);
  });
});

test.describe('Contact form: attachments', () => {
  const send = async (request: import('@playwright/test').APIRequestContext, name: string, mimeType: string, buffer: Buffer) => {
    const msg = await (await request.post('messages', {
      data: { name: 'Qe', email: 'qe.contact@example.com', subject: 'website', message: 'Message with an attachment test.' },
    })).json();
    return request.post(`messages/${msg.id}/attach-file`, { multipart: { file: { name, mimeType, buffer } } });
  };

  test('Verify a .txt attachment is accepted', async ({ request }) => {
    expect((await send(request, 'note.txt', 'text/plain', Buffer.from('hello'))).status()).toBe(200);
  });

  test('[BUG-029] Verify a .pdf attachment is accepted', KNOWN_BUG, async ({ request }) => {
    expect((await send(request, 'doc.pdf', 'application/pdf', Buffer.from('%PDF-1.4\n%%EOF'))).status()).toBe(200);
  });

  test('[BUG-029] Verify a .jpg attachment is accepted', KNOWN_BUG, async ({ request }) => {
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]);
    expect((await send(request, 'pic.jpg', 'image/jpeg', jpg)).status()).toBe(200);
  });

  test('Verify an .exe attachment is rejected', async ({ request }) => {
    expect((await send(request, 'run.exe', 'application/octet-stream', Buffer.from('MZ'))).status()).toBe(400);
  });

  test('[BUG-030] Verify an empty (0 KB) attachment is rejected', KNOWN_BUG, async ({ request }) => {
    expect((await send(request, 'empty.txt', 'text/plain', Buffer.alloc(0))).status()).toBe(400);
  });

  test('[BUG-031] Verify an attachment larger than 500 KB is rejected', KNOWN_BUG, async ({ request }) => {
    expect((await send(request, 'big.txt', 'text/plain', Buffer.alloc(600_000, 'a'))).status()).toBe(400);
  });
});

test.describe('Server hygiene', () => {
  test('Verify the status endpoint responds', async ({ request }) => {
    expect((await request.get('status')).status()).toBe(200);
  });

  test('[BUG-001] Verify application logs are not publicly readable', KNOWN_BUG, async ({ request }) => {
    expect([401, 403, 404]).toContain((await request.get('logs/laravel.log')).status());
  });
});
