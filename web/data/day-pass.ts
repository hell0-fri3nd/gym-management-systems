import 'server-only';

import { fetchAllItems } from '@/data/all-items';
import { apiFetch } from '@/data/api-client';
import { packageData } from '@/data/package';
import {
  type DayPassPayment,
  dayPassPaymentPageSchema,
  type DayPassSale,
  dayPassSaleResultSchema,
  deskVisitPageSchema,
} from '@/types/check-in';
import type { Package } from '@/types/package';

type Buyer = { member_user_id: string } | { guest_id: string };

type NewPayment = {
  payment_id: string;
  amount: string;
};

const listDayPasses = async (): Promise<Package[]> =>
  (await packageData.list()).filter(({ kind }) => kind === 'day_pass');

const listPayments = (day: string, filters: Record<string, string> = {}): Promise<DayPassPayment[]> =>
  fetchAllItems('/payments', dayPassPaymentPageSchema, { ...filters, day });

const selectUnused = (
  payments: DayPassPayment[],
  dayPasses: Package[],
  usedPaymentIds: ReadonlySet<string | null>,
): DayPassPayment[] => {
  const dayPassIds = new Set(dayPasses.map(({ id }) => id));

  return payments.filter(
    ({ id, package_id, cancelled_at }) =>
      cancelled_at === null && dayPassIds.has(package_id) && !usedPaymentIds.has(id),
  );
};

export const dayPassData = {
  list: listDayPasses,
  listPayments,
  selectUnused,

  findUnused: async (personId: string, today: string): Promise<DayPassPayment | null> => {
    const [payments, dayPasses, visits] = await Promise.all([
      listPayments(today, { person_id: personId }),
      listDayPasses(),
      fetchAllItems('/visits', deskVisitPageSchema, { view: 'done_today' }),
    ]);

    return selectUnused(payments, dayPasses, new Set(visits.map(({ payment_id }) => payment_id))).at(0) ?? null;
  },

  sell: ({ package_id, method }: DayPassSale, buyer: Buyer): Promise<NewPayment> =>
    apiFetch('/payments', {
      method: 'POST',
      body: { package_id, method, ...buyer },
      schema: dayPassSaleResultSchema,
    }),
};
