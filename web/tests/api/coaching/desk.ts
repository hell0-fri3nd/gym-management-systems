import { z } from 'zod';

import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import type { TestRole } from '../../e2e/support/roles';
import { read } from '../support/client';

type NewPackage = {
  kind: 'membership' | 'coaching';
  length: number;
  price?: string;
};

type NewMember = {
  packageId: string;
  soldBy?: 'admin' | 'staff';
};

type NewPack = {
  memberId: string;
  packageId: string;
  coachId: string;
};

export const CANCEL_REASON = 'Test sale';

const personSchema = z.object({ id: z.uuid(), name: z.string() });
const registeredSchema = z.object({ id: z.uuid(), name: z.string(), payment_id: z.uuid() });
const packSaleSchema = z.object({ payment_id: z.uuid(), coaching_pack_id: z.uuid() });
const packPageSchema = z.object({ items: z.array(z.object({ id: z.uuid(), sessions_left: z.number() })) });
const membershipPageSchema = z.object({
  items: z.array(z.object({ starts_on: z.iso.date(), ends_on: z.iso.date(), status: z.string().nullable() })),
});

export type Person = z.infer<typeof personSchema>;
export type Pack = { id: string; paymentId: string };

const openPackages = new Set<string>();
const openPayments = new Set<string>();

export const readPerson = (role: TestRole): Promise<Person> => read(role, 'GET', '/auth/me', personSchema);

export const createPackage = async ({ kind, length, price = '10.00' }: NewPackage): Promise<Person> => {
  const saved = await read('admin', 'POST', '/packages', personSchema, {
    status: 201,
    data: {
      name: createTestPerson(`${kind} package`).name,
      kind,
      length,
      price,
      is_on_sale: true,
      password: getAccount('admin').password,
    },
  });
  openPackages.add(saved.id);

  return saved;
};

export const registerMember = async ({ packageId, soldBy = 'staff' }: NewMember) => {
  const person = createTestPerson('Coaching client');
  const saved = await read(soldBy, 'POST', '/members', registeredSchema, {
    status: 201,
    data: {
      name: person.name,
      email: person.email,
      contact_number: person.contactNumber,
      birth_date: '1995-05-05',
      emergency_contact_name: 'Test Contact',
      emergency_contact_number: '09170000001',
      has_consented: true,
      package_id: packageId,
      payment_method: 'cash',
    },
  });
  openPayments.add(saved.payment_id);

  return { id: saved.id, name: saved.name, paymentId: saved.payment_id };
};

export type Member = Awaited<ReturnType<typeof registerMember>>;

export const sellPack = async ({ memberId, packageId, coachId }: NewPack): Promise<Pack> => {
  const sale = await read('staff', 'POST', `/members/${memberId}/coaching-packs`, packSaleSchema, {
    status: 201,
    data: { package_id: packageId, method: 'cash', coach_user_id: coachId },
  });
  openPayments.add(sale.payment_id);

  return { id: sale.coaching_pack_id, paymentId: sale.payment_id };
};

export const cancelPayment = async (paymentId: string): Promise<void> => {
  await read('admin', 'POST', `/payments/${paymentId}/cancel`, z.unknown(), {
    data: { reason: CANCEL_REASON, password: getAccount('admin').password },
  });
  openPayments.delete(paymentId);
};

export const clearSales = async (): Promise<void> => {
  for (const id of openPayments) await cancelPayment(id);

  for (const id of openPackages) {
    await read('admin', 'PATCH', `/packages/${id}`, z.unknown(), {
      data: { is_on_sale: false, password: getAccount('admin').password },
    });
  }

  openPackages.clear();
};

export const readSessionsLeft = async (memberId: string, packId: string): Promise<number | undefined> => {
  const { items } = await read('staff', 'GET', `/members/${memberId}/coaching-packs?size=100`, packPageSchema);

  return items.find(({ id }) => id === packId)?.sessions_left;
};

export const hasMembershipOn = async (memberId: string, day: string): Promise<boolean> => {
  const path = `/members/${memberId}/memberships?size=100`;
  const { items } = await read('staff', 'GET', path, membershipPageSchema);

  return items.some(({ starts_on: start, ends_on: end, status }) => status !== null && start <= day && day <= end);
};

export const renewMembership = async (memberId: string): Promise<void> => {
  const { id } = await createPackage({ kind: 'membership', length: 30 });

  await read('staff', 'POST', `/members/${memberId}/memberships`, z.unknown(), {
    status: 201,
    data: { package_id: id, method: 'cash' },
  });
};
