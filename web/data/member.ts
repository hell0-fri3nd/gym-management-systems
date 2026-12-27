import 'server-only';

import { cache } from 'react';

import { apiFetch } from '@/data/api-client';
import { NotFoundError } from '@/lib/errors';
import { addDays } from '@/lib/format';
import { toQueryString } from '@/lib/query';
import {
  type Member,
  type MemberDetails,
  type MemberFilters,
  memberIdSchema,
  type MemberList,
  type MemberOverview,
  type MemberPage,
  memberPackPageSchema,
  memberPageSchema,
  type MemberPaymentPage,
  memberPaymentPageSchema,
  memberSchema,
  type Membership,
  membershipPageSchema,
  type MembershipSale,
  membershipSaleSchema,
  type MemberVisitPage,
  memberVisitPageSchema,
  type RegisteredMember,
  registeredMemberSchema,
  type RegisterInput,
  type ReminderDelivery,
  reminderResultSchema,
  type RenewInput,
} from '@/types/member';
import { MAX_PAGE_SIZE } from '@/types/page';

const PAGE_SIZE = 10;

type VisitQuery = { page?: number; size: number; date_from?: string; date_to?: string };

const fetchMembers = ({ status, q, page }: MemberFilters, size: number): Promise<MemberPage> =>
  apiFetch(`/members${toQueryString({ status: status === 'all' ? null : status, search: q, page, size })}`, {
    schema: memberPageSchema,
  });

const countMembers = async (status: MemberFilters['status'], q: string) =>
  (await fetchMembers({ status, q, page: 1 }, 1)).total;

const fetchVisits = (id: string, query: VisitQuery): Promise<MemberVisitPage> =>
  apiFetch(`/visits${toQueryString({ view: 'history', person_id: id, ...query })}`, { schema: memberVisitPageSchema });

const fetchPayments = (id: string, page: number, size: number): Promise<MemberPaymentPage> =>
  apiFetch(`/payments${toQueryString({ person_id: id, page, size })}`, { schema: memberPaymentPageSchema });

const listMemberships = async (id: string): Promise<Membership[]> => {
  const { items } = await apiFetch(`/members/${id}/memberships${toQueryString({ size: MAX_PAGE_SIZE })}`, {
    schema: membershipPageSchema,
  });

  return items;
};

const fetchMember = async (id: string): Promise<Member | null> => {
  if (!memberIdSchema.safeParse(id).success) return null;

  try {
    return await apiFetch(`/members/${id}`, { schema: memberSchema });
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
};

export const memberData = {
  list: async (filters: MemberFilters): Promise<MemberList> => {
    const [members, all, active, expiring, expired] = await Promise.all([
      fetchMembers(filters, PAGE_SIZE),
      countMembers('all', filters.q),
      countMembers('active', filters.q),
      countMembers('expiring', filters.q),
      countMembers('expired', filters.q),
    ]);

    return { ...members, counts: { all, active, expiring, expired } };
  },

  get: cache(fetchMember),

  getLatestMembership: async (id: string): Promise<Membership | null> =>
    (await listMemberships(id)).find((membership) => membership.cancelled_at === null) ?? null,

  getOverview: async (id: string, today: string): Promise<MemberOverview> => {
    const monthStart = `${today.slice(0, 7)}-01`;
    const lastMonthEnd = addDays(monthStart, -1);
    const lastMonthStart = `${lastMonthEnd.slice(0, 7)}-01`;
    const [thisMonth, lastMonth, latest, memberships, packs, payments] = await Promise.all([
      fetchVisits(id, { size: 1, date_from: monthStart, date_to: today }),
      fetchVisits(id, { size: 1, date_from: lastMonthStart, date_to: lastMonthEnd }),
      fetchVisits(id, { size: 1 }),
      listMemberships(id),
      apiFetch(`/members/${id}/coaching-packs${toQueryString({ size: MAX_PAGE_SIZE })}`, {
        schema: memberPackPageSchema,
      }),
      fetchPayments(id, 1, MAX_PAGE_SIZE),
    ]);
    const amounts = new Map(payments.items.map((payment) => [payment.id, payment.amount]));

    return {
      visits_this_month: thisMonth.total,
      visits_last_month: lastMonth.total,
      last_visit_at: latest.items.at(0)?.checked_in_at ?? null,
      memberships: memberships.map((membership) => ({
        ...membership,
        amount: amounts.get(membership.payment_id) ?? null,
      })),
      packs: packs.items,
    };
  },

  listVisits: (id: string, page: number): Promise<MemberVisitPage> => fetchVisits(id, { page, size: PAGE_SIZE }),

  listPayments: (id: string, page: number): Promise<MemberPaymentPage> => fetchPayments(id, page, PAGE_SIZE),

  register: (input: RegisterInput): Promise<RegisteredMember> =>
    apiFetch('/members', { method: 'POST', body: input, schema: registeredMemberSchema }),

  update: (id: string, details: MemberDetails): Promise<Member> =>
    apiFetch(`/members/${id}`, { method: 'PATCH', body: details, schema: memberSchema }),

  renew: (id: string, input: RenewInput): Promise<MembershipSale> =>
    apiFetch(`/members/${id}/memberships`, { method: 'POST', body: input, schema: membershipSaleSchema }),

  remind: async (id: string): Promise<ReminderDelivery[]> => {
    const { deliveries } = await apiFetch(`/members/${id}/remind`, { method: 'POST', schema: reminderResultSchema });

    return deliveries;
  },
};
