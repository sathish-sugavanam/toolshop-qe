import { test, expect, KNOWN_BUG } from '../../src/fixtures/api';
import { SEEDED, STRONG_PASSWORD } from '../../src/data/accounts';
import { bearer, createUser, decodeJwt, login } from '../../src/api/client';

test.describe('Auth: login', () => {
  test('Verify a registered customer can log in and receives a bearer token', async ({ request, customer }) => {
    const res = await login(request, customer.user.email, customer.user.password);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.token_type).toBe('bearer');
    expect(body.access_token).toBeTruthy();
  });

  test('Verify login is rejected with 401 for a wrong password', async ({ request, customer }) => {
    const res = await login(request, customer.user.email, 'definitely-wrong');
    expect(res.status()).toBe(401);
  });

  test('Verify login is rejected for an unknown email', async ({ request }) => {
    const res = await login(request, 'nobody.here@example.com', STRONG_PASSWORD);
    expect(res.status()).toBe(401);
  });

  test('Verify login with an empty body is rejected', async ({ request }) => {
    const res = await request.post('users/login', { data: {} });
    expect([400, 401, 422]).toContain(res.status());
  });

  test('Verify an authenticated user can read their own profile via /users/me', async ({ request, customer }) => {
    const res = await request.get('users/me', { headers: bearer(customer.token) });
    expect(res.status()).toBe(200);
    expect((await res.json()).email).toBe(customer.user.email);
  });

  test('Verify /users/me without a token returns 401', async ({ request }) => {
    expect((await request.get('users/me')).status()).toBe(401);
  });

  test('Verify a tampered token is rejected', async ({ request, customer }) => {
    const res = await request.get('users/me', { headers: bearer(customer.token.slice(0, -3) + 'abc') });
    expect(res.status()).toBe(401);
  });

  test('Verify a token stops working after logout', async ({ request }) => {
    const { token } = await createUser(request);
    expect((await request.get('users/logout', { headers: bearer(token) })).status()).toBe(200);
    expect((await request.get('users/me', { headers: bearer(token) })).status()).toBe(401);
  });

  test('Verify a refreshed token can be used to access the account', async ({ request, customer }) => {
    const res = await request.get('users/refresh', { headers: bearer(customer.token) });
    expect(res.status()).toBe(200);
    const { access_token } = await res.json();
    expect((await request.get('users/me', { headers: bearer(access_token) })).status()).toBe(200);
  });
});

test.describe('Auth: lockout and token lifetime', () => {
  test('[BUG-022] Verify one failed login does not lock the account (lock only after 3 consecutive failures)', KNOWN_BUG, async ({ request }) => {
    const { user } = await createUser(request);
    await login(request, user.email, 'wrong-1');
    const res = await login(request, user.email, user.password);
    expect(res.status(), 'correct password after a single failure').toBe(200);
  });

  test('Verify the account is locked after 3 consecutive failed logins, even with the right password', async ({ request }) => {
    const { user } = await createUser(request);
    for (const n of [1, 2, 3]) await login(request, user.email, `wrong-${n}`);
    const res = await login(request, user.email, user.password);
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toMatch(/locked/i);
  });

  test('[BUG-003] Verify the access token lifetime is reasonable (at most 24 hours)', KNOWN_BUG, async ({ request, customer }) => {
    const { iat, exp } = decodeJwt(customer.token);
    expect((exp - iat) / 3600, 'token lifetime in hours').toBeLessThanOrEqual(24);
  });

  test('[BUG-008] Verify an SQL injection payload in the email cannot log in as another user', KNOWN_BUG, async ({ request }) => {
    const res = await login(request, `${SEEDED.admin.email}' -- `, 'not-the-password');
    expect(res.status()).not.toBe(200);
  });
});

test.describe('Auth: forgot and change password', () => {
  test('[BUG-021] Verify forgot-password for an unknown email returns a handled response, not a 500 stack trace', KNOWN_BUG, async ({ request }) => {
    const res = await request.post('users/forgot-password', { data: { email: 'nobody.here@example.com' } });
    expect(res.status()).toBeLessThan(500);
    expect(await res.text()).not.toContain('/var/www');
  });

  test('[BUG-021] Verify forgot-password rejects a malformed email with 422', KNOWN_BUG, async ({ request }) => {
    const res = await request.post('users/forgot-password', { data: { email: 'not-an-email' } });
    expect(res.status()).toBe(422);
  });

  test('[BUG-026] Verify the new password works after a successful password change', KNOWN_BUG, async ({ request }) => {
    const { user, token } = await createUser(request);
    const next = 'N3w!Passw0rdXyz';
    const change = await request.post('users/change-password', {
      headers: bearer(token),
      data: { current_password: user.password, new_password: next, new_password_confirmation: next },
    });
    expect(change.status()).toBe(200);
    expect((await login(request, user.email, next)).status(), 'login with new password').toBe(200);
  });

  test('Verify change-password rejects a wrong current password', async ({ request, customer }) => {
    const res = await request.post('users/change-password', {
      headers: bearer(customer.token),
      data: { current_password: 'wrong', new_password: 'N3w!Passw0rdXyz', new_password_confirmation: 'N3w!Passw0rdXyz' },
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  test('Verify change-password requires authentication', async ({ request }) => {
    const res = await request.post('users/change-password', {
      data: { current_password: 'a', new_password: 'b', new_password_confirmation: 'b' },
    });
    expect(res.status()).toBe(401);
  });
});
