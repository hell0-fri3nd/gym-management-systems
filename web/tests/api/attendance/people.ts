import { z } from 'zod';

import { toGymDate } from '../../../lib/clock';
import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import { read } from '../support/client';

type TestPerson = ReturnType<typeof createTestPerson>;
type Buyer = { member_user_id: string } | { guest_id: string };

const DAY_MS = 86_400_000;

const PACKAGES = {
  day_pass: { prefix: 'API Attendance Day Pass', length: 1, price: '150.00' },
  membership: { prefix: 'API Attendance Monthly', length: 30, price: '1500.00' },
} as const;

type PackageKind = keyof typeof PACKAGES;

const savedSchema = z.object({ id: z.uuid() });
const saleSchema = z.object({ payment_id: z.uuid() });
const packagePageSchema = z.object({
  items: z.array(z.object({ id: z.uuid(), name: z.string(), is_on_sale: z.boolean() })),
});

const packageIds = new Map<PackageKind, Promise<string>>();

const preparePackage = async (kind: PackageKind): Promise<string> => {
  const { prefix, length, price } = PACKAGES[kind];
  const path = `/packages?kind=${kind}&size=100&sort=-created_at`;
  const { items } = await read('admin', 'GET', path, packagePageSchema);
  const found = items.find((item) => item.is_on_sale && item.name.startsWith(prefix));

  if (found) return found.id;

  const { id } = await read('admin', 'POST', '/packages', savedSchema, {
    status: 201,
    data: {
      name: `${prefix} ${crypto.randomUUID()}`,
      kind,
      length,
      price,
      is_on_sale: true,
      password: getAccount('admin').password,
    },
  });

  return id;
};

export const getPackageId = (kind: PackageKind): Promise<string> => {
  const saved = packageIds.get(kind);

  if (saved) return saved;

  const id = preparePackage(kind);
  packageIds.set(kind, id);

  return id;
};

export const registerMember = async (
  label: string,
  { startsInDays = 0 } = {},
): Promise<TestPerson & { id: string }> => {
  const person = createTestPerson(label);
  const { id } = await read('admin', 'POST', '/members', savedSchema, {
    status: 201,
    data: {
      name: person.name,
      email: person.email,
      contact_number: person.contactNumber,
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Contact',
      emergency_contact_number: '09170000001',
      has_consented: true,
      package_id: await getPackageId('membership'),
      payment_method: 'cash',
      starts_on: toGymDate(new Date(Date.now() + startsInDays * DAY_MS)),
    },
  });

  return { ...person, id };
};

export const sellDayPass = async (buyer: Buyer): Promise<string> => {
  const { payment_id: paymentId } = await read('admin', 'POST', '/payments', saleSchema, {
    status: 201,
    data: { ...buyer, package_id: await getPackageId('day_pass'), method: 'cash' },
  });

  return paymentId;
};

export const toGuest = ({ name, email, contactNumber }: TestPerson) => ({
  name,
  email,
  contact_number: contactNumber,
  has_consented: true,
});

export const readOwnId = async (role: 'staff' | 'member'): Promise<string> =>
  (await read(role, 'GET', '/auth/me', savedSchema)).id;
