import 'server-only';

import { dayPassData } from '@/data/day-pass';
import { getGymToday } from '@/lib/clock';
import { ApiError, toActionFailure } from '@/lib/errors';
import { DESK_MESSAGES, SALE_MESSAGES } from '@/lib/visit-messages';
import type { ActionResult } from '@/types/action';
import type { DayPassEntry, DayPassSale, DeskVisit, SettledDayPass } from '@/types/check-in';

type EntryRequest = {
  buyer: { member_user_id: string } | { guest_id: string };
  sale: DayPassSale | null;
  staffName: string;
  enter: (paymentId: string | null) => Promise<DeskVisit>;
};

const UNPAID_CODES = new Set(['membership_ended', 'day_pass_needed']);

const enterUnpaid = async ({ enter }: EntryRequest): Promise<ActionResult<DeskVisit | null>> => {
  try {
    return { ok: true, data: await enter(null) };
  } catch (error) {
    if (error instanceof ApiError && UNPAID_CODES.has(error.code)) return { ok: true, data: null };

    return toActionFailure(error, DESK_MESSAGES);
  }
};

const settleDayPass = async ({ buyer, sale, staffName }: EntryRequest): Promise<ActionResult<SettledDayPass>> => {
  const personId = 'guest_id' in buyer ? buyer.guest_id : buyer.member_user_id;

  try {
    const unused = await dayPassData.findUnused(personId, getGymToday());

    if (unused) {
      const { id, amount, method, received_by_name } = unused;

      return {
        ok: true,
        data: { payment_id: id, amount, method, received_by: received_by_name ?? 'the front desk', is_new: false },
      };
    }

    if (!sale) return { ok: false, error: 'The day pass is not paid yet. Record the payment first.' };

    const paid = await dayPassData.sell(sale, buyer);

    return { ok: true, data: { ...paid, method: sale.method, received_by: staffName, is_new: true } };
  } catch (error) {
    return toActionFailure(error, SALE_MESSAGES);
  }
};

export const enterWithDayPass = async (request: EntryRequest): Promise<ActionResult<DayPassEntry>> => {
  const entered = await enterUnpaid(request);

  if (!entered.ok) return entered;
  if (entered.data) return { ok: true, data: { visit: entered.data, pass: null } };

  const settled = await settleDayPass(request);

  if (!settled.ok) return settled;

  try {
    return { ok: true, data: { visit: await request.enter(settled.data.payment_id), pass: settled.data } };
  } catch (error) {
    const { error: reason } = toActionFailure(error, DESK_MESSAGES);

    return {
      ok: false,
      error: `The day pass is paid, but the check-in didn't go through. ${reason} Try again: the day pass is not charged twice.`,
    };
  }
};
