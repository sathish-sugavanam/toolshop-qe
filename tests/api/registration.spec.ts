import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { buildUser } from '../../src/data/accounts';

const register = (request: import('@playwright/test').APIRequestContext, data: object) =>
  request.post('users/register', { data });

test.describe('Registration: happy path and field rules', () => {
  test('Verify a customer can register with valid details', async ({ request }) => {
    const res = await register(request, buildUser());
    expect(res.status()).toBe(201);
  });

  test('Verify the registered user is returned without a role of admin', async ({ request }) => {
    const res = await register(request, buildUser());
    expect((await res.json()).role ?? 'user').not.toBe('admin');
  });

  test('Verify registration is rejected for a customer under 18', async ({ request }) => {
    const res = await register(request, buildUser({ dob: '2015-01-01' }));
    expect(res.status()).toBe(422);
    expect((await res.json()).dob?.[0]).toMatch(/18/);
  });

  test('[BUG-035] Verify registration accepts a customer who turns 18 today (boundary)', KNOWN_BUG, async ({ request }) => {
    const d = new Date();
    const dob = `${d.getFullYear() - 18}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect((await register(request, buildUser({ dob }))).status()).toBe(201);
  });

  test('Verify registration is rejected for a customer one day short of 18', async ({ request }) => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const dob = `${d.getFullYear() - 18}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    expect((await register(request, buildUser({ dob }))).status()).toBe(422);
  });

  for (const [label, field, value] of [
    ['digits in first name', 'first_name', 'Qe123'],
    ['digits in last name', 'last_name', 'Test3r'],
  ] as const) {
    test(`Verify registration is rejected for ${label}`, async ({ request }) => {
      const res = await register(request, buildUser({ [field]: value }));
      expect(res.status()).toBe(422);
    });
  }

  for (const field of ['first_name', 'last_name', 'email', 'password', 'dob', 'address', 'city', 'country'] as const) {
    test(`${field === 'dob' ? '[BUG-036] ' : ''}Verify registration is rejected with 422 when ${field} is missing`, field === 'dob' ? KNOWN_BUG : {}, async ({ request }) => {
      const user: Record<string, unknown> = { ...buildUser() };
      delete user[field];
      expect((await register(request, user)).status()).toBe(422);
    });
  }
});

test.describe('Registration: known defects', () => {
  test('[BUG-023] Verify a password shorter than 9 characters is rejected', KNOWN_BUG, async ({ request }) => {
    const res = await register(request, buildUser({ password: 'abc12' }));
    expect(res.status()).toBe(422);
  });

  test('Verify a password of exactly 9 characters is accepted (boundary)', async ({ request }) => {
    expect((await register(request, buildUser({ password: 'Abcde1!xy' }))).status()).toBe(201);
  });

  test('[BUG-024] Verify an email without a valid format is rejected', KNOWN_BUG, async ({ request }) => {
    const res = await register(request, buildUser({ email: 'notanemail' }));
    expect(res.status()).toBe(422);
  });

  test('[BUG-002] Verify the registration response does not return the password hash', KNOWN_BUG, async ({ request }) => {
    const res = await register(request, buildUser());
    expect(await res.json()).not.toHaveProperty('password');
  });

  test('Verify a duplicate email is rejected with 409', async ({ request }) => {
    const user = buildUser();
    await register(request, user);
    expect((await register(request, user)).status()).toBe(409);
  });

  test('[BUG-025] Verify the duplicate-email error does not reveal a password hint', KNOWN_BUG, async ({ request }) => {
    const user = buildUser();
    await register(request, user);
    const res = await register(request, user);
    expect(await res.text()).not.toMatch(/hint|cat/i);
  });

  test('[BUG-039] Verify names with umlauts and apostrophes are accepted (O\'Neil, Jürgen)', KNOWN_BUG, async ({ request }) => {
    const res = await register(request, buildUser({ first_name: 'Jürgen', last_name: "O'Neil" }));
    expect(res.status()).toBe(201);
  });
});
