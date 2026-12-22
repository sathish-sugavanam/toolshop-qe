// Simple load check for Toolshop. Brief limits: max 2 virtual users, afternoons only, about 1 minute.
// Run: k6 run perf/toolshop.k6.js            (BASE_URL env var overrides the host)
// Setup registers one fresh throwaway customer through the API (never the seeded accounts, which lock after one
// wrong password). Journey is read-only plus that login: browse, search, filter, detail, login, profile.
import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'https://d24o8yvulo0n9g.cloudfront.net';
const API = `${BASE}/api`;
const JSON_HDR = { 'Content-Type': 'application/json', Accept: 'application/json' };
const PASSWORD = 'Str0ng!Passw0rd';

export const options = {
  vus: 2,
  duration: '1m',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1500'],
    'http_req_duration{name:products}': ['p(95)<1000'],
    'http_req_duration{name:login}': ['p(95)<2000'],
    checks: ['rate>0.99'],
  },
};

export function setup() {
  const email = `qe.perf.${Date.now()}@example.com`;
  const res = http.post(`${API}/users/register`, JSON.stringify({
    first_name: 'Qe', last_name: 'Perf', address: '1 Test St', city: 'Vienna', state: 'Vienna', country: 'AT',
    postcode: '1010', phone: '0123456789', dob: '1990-01-01', email, password: PASSWORD,
  }), { headers: JSON_HDR });
  if (res.status !== 201) throw new Error(`perf setup: register failed ${res.status}: ${res.body}`);
  return { email };
}

const TERMS = ['hammer', 'pliers', 'saw', 'drill'];

export default function (data) {
  group('browse and search', () => {
    const list = http.get(`${API}/products?page=1`, { tags: { name: 'products' } });
    check(list, { 'products 200': (r) => r.status === 200, 'has data': (r) => r.json('data.0.id') !== undefined });

    const term = TERMS[Math.floor(Math.random() * TERMS.length)];
    const search = http.get(`${API}/products/search?q=${term}`, { tags: { name: 'search' } });
    check(search, { 'search 200': (r) => r.status === 200 });

    const sorted = http.get(`${API}/products?sort=price,asc&between=price,10,100`, { tags: { name: 'filter-sort' } });
    check(sorted, { 'filter 200': (r) => r.status === 200 });

    const id = list.json('data.0.id');
    const detail = http.get(`${API}/products/${id}`, { tags: { name: 'product-detail' } });
    check(detail, { 'detail 200': (r) => r.status === 200 });
  });
  sleep(1);

  group('login and profile', () => {
    const res = http.post(`${API}/users/login`, JSON.stringify({ email: data.email, password: PASSWORD }),
      { headers: JSON_HDR, tags: { name: 'login' } });
    check(res, { 'login 200': (r) => r.status === 200 });
    const token = res.json('access_token');
    if (token) {
      const me = http.get(`${API}/users/me`, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, tags: { name: 'me' } });
      check(me, { 'me 200': (r) => r.status === 200 });
    }
  });
  sleep(2);
}
