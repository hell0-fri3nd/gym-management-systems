import { getAccount } from '../../e2e/support/env';
import { type Caller, read } from '../support/client';
import { createPageSchema } from '../support/contract';

import { membershipSchema, memberPackSchema, paymentSchema, saleSchema } from './schemas';

export const CANCEL_REASON = 'Test entry made by mistake';

export const recordPayment = (caller: Caller, data: Record<string, string>) =>
  read(caller, 'POST', '/payments', saleSchema, { status: 201, data });

export const renewMembership = (memberId: string, packageId: string, startsOn?: string) =>
  read('staff', 'POST', `/members/${memberId}/memberships`, saleSchema, {
    status: 201,
    data: { package_id: packageId, method: 'cash', starts_on: startsOn },
  });

export const sellPack = (memberId: string, packageId: string, coachId: string) =>
  read('staff', 'POST', `/members/${memberId}/coaching-packs`, saleSchema, {
    status: 201,
    data: { package_id: packageId, method: 'gcash', coach_user_id: coachId },
  });

export const cancelPayment = (paymentId: string, caller: Caller = 'admin') =>
  read(caller, 'POST', `/payments/${paymentId}/cancel`, paymentSchema, {
    data: { reason: CANCEL_REASON, password: getAccount('admin').password },
  });

export const listPayments = (personId: string, query = '') =>
  read('staff', 'GET', `/payments?person_id=${personId}${query}`, createPageSchema(paymentSchema));

export const listMemberships = (memberId: string, query = '', caller: Caller = 'staff') =>
  read(caller, 'GET', `/members/${memberId}/memberships${query}`, createPageSchema(membershipSchema));

export const listPacks = (memberId: string, query = '', caller: Caller = 'staff') =>
  read(caller, 'GET', `/members/${memberId}/coaching-packs${query}`, createPageSchema(memberPackSchema));
