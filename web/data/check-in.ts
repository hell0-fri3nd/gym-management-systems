import 'server-only';

import { fetchAllItems } from '@/data/all-items';
import { apiFetch } from '@/data/api-client';
import { dayPassData } from '@/data/day-pass';
import { toQueryString } from '@/lib/query';
import {
  checkInMemberPageSchema,
  type Desk,
  type DeskVisit,
  deskVisitPageSchema,
  deskVisitSchema,
  type MemberSearch,
  type WalkInGuest,
} from '@/types/check-in';

const MIN_SEARCH_LENGTH = 2;
const SEARCH_SIZE = 20;

type Admission = {
  member_user_id: string | null;
  payment_id: string | null;
};

const settleVisit = (visitId: string, step: 'check-out' | 'undo'): Promise<DeskVisit> =>
  apiFetch(`/visits/${visitId}/${step}`, { method: 'POST', schema: deskVisitSchema });

export const checkInData = {
  getDesk: async (today: string): Promise<Desk> => {
    const [waiting, done, dayPasses, payments] = await Promise.all([
      fetchAllItems('/visits', deskVisitPageSchema, { view: 'waiting' }),
      fetchAllItems('/visits', deskVisitPageSchema, { view: 'done_today' }),
      dayPassData.list(),
      dayPassData.listPayments(today),
    ]);
    const usedPaymentIds = new Set(done.map(({ payment_id }) => payment_id));
    const unused = dayPassData.selectUnused(payments, dayPasses, usedPaymentIds);

    return {
      waiting,
      done,
      day_passes: dayPasses
        .filter(({ is_on_sale }) => is_on_sale)
        .map(({ id, name, price }) => ({ id, name, price })),
      paid_person_ids: unused.flatMap(({ member_user_id, guest_id }) => member_user_id ?? guest_id ?? []),
    };
  },

  searchMembers: async (query: string): Promise<MemberSearch> => {
    if (query.length < MIN_SEARCH_LENGTH) return { query, members: [], total: 0 };

    const { items, total } = await apiFetch(`/members${toQueryString({ search: query, size: SEARCH_SIZE })}`, {
      schema: checkInMemberPageSchema,
    });

    return { query, members: items, total };
  },

  createForMember: ({ member_user_id, payment_id }: Admission): Promise<DeskVisit> =>
    apiFetch('/visits', { method: 'POST', body: { member_user_id, payment_id }, schema: deskVisitSchema }),

  createForGuest: (guest: WalkInGuest): Promise<DeskVisit> =>
    apiFetch('/visits', { method: 'POST', body: { guest }, schema: deskVisitSchema }),

  checkIn: (visitId: string, { member_user_id, payment_id }: Admission): Promise<DeskVisit> =>
    apiFetch(`/visits/${visitId}/check-in`, {
      method: 'POST',
      body: { member_user_id, payment_id },
      schema: deskVisitSchema,
    }),

  checkOut: (visitId: string): Promise<DeskVisit> => settleVisit(visitId, 'check-out'),

  undo: (visitId: string): Promise<DeskVisit> => settleVisit(visitId, 'undo'),
};
