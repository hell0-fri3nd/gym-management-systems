import { createTestPerson } from '../../e2e/support/people';
import type { TestRole } from '../../e2e/support/roles';
import { type Caller, read } from '../support/client';
import { createPageSchema } from '../support/contract';

import { memberListItemSchema, memberSchema, registeredSchema, signedInSchema } from './schemas';

export const getRegistration = (packageId: string) => {
  const { name, email, contactNumber } = createTestPerson('Member');

  return {
    name,
    email,
    contact_number: contactNumber,
    birth_date: '1995-05-05',
    emergency_contact_name: 'Test Contact',
    emergency_contact_number: '09170000001',
    has_consented: true,
    package_id: packageId,
    payment_method: 'cash',
  };
};

type Registration = ReturnType<typeof getRegistration> & { starts_on?: string };

export const registerMember = async (details: Registration, caller: Caller = 'admin') => {
  const registered = await read(caller, 'POST', '/members', registeredSchema, { status: 201, data: details });

  return { ...details, ...registered };
};

export type RegisteredMember = Awaited<ReturnType<typeof registerMember>>;

export const readMember = (id: string, caller: Caller = 'staff') =>
  read(caller, 'GET', `/members/${id}`, memberSchema);

export const searchMembers = (search: string, query = '') =>
  read('staff', 'GET', `/members?search=${encodeURIComponent(search)}${query}`, createPageSchema(memberListItemSchema));

export const readSignedIn = (role: TestRole) => read(role, 'GET', '/auth/me', signedInSchema);
