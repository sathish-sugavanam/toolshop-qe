import { randomUUID } from 'node:crypto';

/** Seeded accounts from the product brief. Read-only use: never mutate these. */
export const SEEDED = {
  admin: { email: 'admin@practicesoftwaretesting.com', password: 'welcome01' },
  customer: { email: 'customer@practicesoftwaretesting.com', password: 'welcome01' },
  customer2: { email: 'customer2@practicesoftwaretesting.com', password: 'welcome01' },
} as const;

export const STRONG_PASSWORD = 'Str0ng!Passw0rd';

export interface NewUser {
  first_name: string;
  last_name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postcode: string;
  phone: string;
  dob: string;
  email: string;
  password: string;
}

/** Builds a unique, valid registration payload. Override fields to build negative cases. */
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    first_name: 'Qe',
    last_name: 'Tester',
    address: '1 Test Street',
    city: 'Vienna',
    state: 'Vienna',
    country: 'AT',
    postcode: '1010',
    phone: '0123456789',
    dob: '1990-01-01',
    email: `qe.${randomUUID().slice(0, 8)}@example.com`,
    password: STRONG_PASSWORD,
    ...overrides,
  };
}
