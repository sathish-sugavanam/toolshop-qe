import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { bearer } from '../../src/api/client';

test.describe('Users: profile', () => {
  test('[BUG-027] Verify /users/me reflects an address and city update immediately', KNOWN_BUG, async ({ request, customer }) => {
    const res = await request.put(`users/${customer.id}`, {
      headers: bearer(customer.token),
      data: { ...customer.user, address: '2 New Street', city: 'Graz' },
    });
    expect(res.status()).toBe(200);
    const me = await (await request.get('users/me', { headers: bearer(customer.token) })).json();
    expect({ address: me.address, city: me.city }).toEqual({ address: '2 New Street', city: 'Graz' });
  });

  test('[BUG-027] Verify /users/me reflects a first name update immediately', KNOWN_BUG, async ({ request, customer }) => {
    await request.put(`users/${customer.id}`, { headers: bearer(customer.token), data: { ...customer.user, first_name: 'Changed' } });
    const me = await (await request.get('users/me', { headers: bearer(customer.token) })).json();
    expect(me.first_name).toBe('Changed');
  });

  test('Verify a profile update is saved (visible when reading the user by id)', async ({ request, customer }) => {
    await request.put(`users/${customer.id}`, { headers: bearer(customer.token), data: { ...customer.user, city: 'Graz' } });
    const byId = await (await request.get(`users/${customer.id}`, { headers: bearer(customer.token) })).json();
    expect(byId.city).toBe('Graz');
  });

  test('Verify a customer cannot update another customer (403)', async ({ request, customer, otherCustomer }) => {
    const res = await request.put(`users/${otherCustomer.id}`, {
      headers: bearer(customer.token),
      data: { ...otherCustomer.user, first_name: 'Hacked' },
    });
    expect(res.status()).toBe(403);
    const victim = await (await request.get('users/me', { headers: bearer(otherCustomer.token) })).json();
    expect(victim.first_name).toBe('Qe');
  });
});

test.describe('Users: access control and data exposure', () => {
  test('[BUG-004] Verify a customer cannot read another customer\'s profile by id', KNOWN_BUG, async ({ request, customer, otherCustomer }) => {
    const res = await request.get(`users/${otherCustomer.id}`, { headers: bearer(customer.token) });
    expect([401, 403, 404]).toContain(res.status());
  });

  test('[BUG-005] Verify a customer cannot list all users (admin only)', KNOWN_BUG, async ({ request, customer }) => {
    const res = await request.get('users', { headers: bearer(customer.token) });
    expect([401, 403]).toContain(res.status());
  });

  test('Verify an anonymous caller cannot list users', async ({ request }) => {
    expect((await request.get('users')).status()).toBe(401);
  });

  test('[BUG-002] Verify /users/me does not expose the password hash', KNOWN_BUG, async ({ request, customer }) => {
    const me = await (await request.get('users/me', { headers: bearer(customer.token) })).json();
    expect(me).not.toHaveProperty('password');
  });

  test('[BUG-002] Verify the admin user list does not expose password hashes', KNOWN_BUG, async ({ request, adminToken }) => {
    const body = await (await request.get('users', { headers: bearer(adminToken) })).json();
    expect(body.data[0]).not.toHaveProperty('password');
  });

  test('[BUG-026] Verify a changed password is stored hashed, not as the plain text the user typed', KNOWN_BUG, async ({ request, adminToken, customer }) => {
    const next = 'N3w!Passw0rdXyz';
    await request.post('users/change-password', {
      headers: bearer(customer.token),
      data: { current_password: customer.user.password, new_password: next, new_password_confirmation: next },
    });
    const byId = await (await request.get(`users/${customer.id}`, { headers: bearer(adminToken) })).json();
    expect(byId.password).not.toBe(next);
  });

  test('[BUG-005] Verify /users/me does not expose internal flags to the customer (enabled, failed_login_attempts)', KNOWN_BUG, async ({ request, customer }) => {
    const me = await (await request.get('users/me', { headers: bearer(customer.token) })).json();
    expect(me).not.toHaveProperty('failed_login_attempts');
  });

  test('[BUG-013] Verify a customer deleting another user gets 403 Forbidden, not 401', KNOWN_BUG, async ({ request, customer, otherCustomer }) => {
    const res = await request.delete(`users/${otherCustomer.id}`, { headers: bearer(customer.token) });
    expect(res.status()).toBe(403);
  });

  test('Verify the admin can list users', async ({ request, adminToken }) => {
    const res = await request.get('users', { headers: bearer(adminToken) });
    expect(res.status()).toBe(200);
    expect((await res.json()).data.length).toBeGreaterThan(0);
  });

  test('[BUG-038] Verify an admin can search users by full email address', KNOWN_BUG, async ({ request, adminToken, customer }) => {
    const res = await request.get(`users/search?q=${encodeURIComponent(customer.user.email)}`, { headers: bearer(adminToken) });
    expect(res.status()).toBe(200);
    expect((await res.json()).total).toBeGreaterThanOrEqual(1);
  });
});
