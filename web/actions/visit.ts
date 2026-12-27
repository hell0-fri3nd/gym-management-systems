'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { checkInData } from '@/data/check-in';
import { enterWithDayPass } from '@/lib/day-pass-entry';
import { ApiError, toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import { DESK_MESSAGES } from '@/lib/visit-messages';
import type { ActionResult } from '@/types/action';
import {
  type CheckInOutcome,
  dayPassCheckInSchema,
  type DayPassEntry,
  type DeskVisit,
  walkInSchema,
} from '@/types/check-in';

const CHECK_IN_PATH = '/check-in';
const INVALID = { ok: false, error: 'Check the details, then try again.' } as const;
const WAITS_IN_LIST = 'They are in the Waiting list, so you can also finish there.';

const waitingCheckInSchema = z.object({ visit_id: z.uuid(), member_user_id: z.uuid().nullable() });

const finish = async <Data>(request: () => Promise<ActionResult<Data>>): Promise<ActionResult<Data>> => {
  try {
    return await request();
  } catch (error) {
    return toActionFailure(error, DESK_MESSAGES);
  } finally {
    revalidatePath(CHECK_IN_PATH);
  }
};

const enter = (send: () => Promise<DeskVisit>): Promise<ActionResult<CheckInOutcome>> =>
  finish<CheckInOutcome>(async () => {
    try {
      return { ok: true, data: { outcome: 'checked_in', visit: await send() } };
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 'membership_ended') throw error;

      return { ok: true, data: { outcome: 'membership_ended' } };
    }
  });

export const checkInMember = async (memberId: unknown): Promise<ActionResult<CheckInOutcome>> => {
  await getCurrentUser();

  const id = z.uuid().safeParse(memberId);

  if (!id.success) return INVALID;

  return enter(() => checkInData.createForMember({ member_user_id: id.data, payment_id: null }));
};

export const checkInWaiting = async (input: unknown): Promise<ActionResult<CheckInOutcome>> => {
  await getCurrentUser();

  const parsed = waitingCheckInSchema.safeParse(input);

  if (!parsed.success) return INVALID;

  const { visit_id, member_user_id } = parsed.data;

  return enter(() => checkInData.checkIn(visit_id, { member_user_id, payment_id: null }));
};

export const checkInWithDayPass = async (input: unknown): Promise<ActionResult<DayPassEntry>> => {
  const { name: staffName } = await getCurrentUser();
  const parsed = dayPassCheckInSchema.safeParse(input);

  if (!parsed.success) return INVALID;

  const { target, sale } = parsed.data;
  const { visit_id, member_user_id, guest_id } = target;
  const buyer = guest_id ? { guest_id } : member_user_id && { member_user_id };

  if (!buyer) return INVALID;

  return finish(() =>
    enterWithDayPass({
      buyer,
      sale,
      staffName,
      enter: (payment_id) =>
        visit_id
          ? checkInData.checkIn(visit_id, { member_user_id, payment_id })
          : checkInData.createForMember({ member_user_id, payment_id }),
    }),
  );
};

export const checkInWalkIn = async (input: unknown): Promise<ActionResult<DayPassEntry>> => {
  const { name: staffName } = await getCurrentUser();
  const parsed = walkInSchema.safeParse(input);

  if (!parsed.success) return { ...INVALID, fieldErrors: getFieldErrors(parsed.error) };

  const { guest, sale } = parsed.data;

  return finish(async () => {
    const waiting = await checkInData.createForGuest(guest);

    if (!waiting.person) return { ok: false, error: DESK_MESSAGES.person_not_confirmed };

    const entry = await enterWithDayPass({
      buyer: { guest_id: waiting.person.id },
      sale,
      staffName,
      enter: (payment_id) => checkInData.checkIn(waiting.id, { member_user_id: null, payment_id }),
    });

    return entry.ok ? entry : { ...entry, error: `${entry.error} ${WAITS_IN_LIST}` };
  });
};

const settle = async (
  visitId: unknown,
  send: (id: string) => Promise<DeskVisit>,
): Promise<ActionResult<DeskVisit>> => {
  await getCurrentUser();

  const id = z.uuid().safeParse(visitId);

  if (!id.success) return INVALID;

  return finish(async () => ({ ok: true, data: await send(id.data) }));
};

export const checkOutVisit = async (visitId: unknown): Promise<ActionResult<DeskVisit>> =>
  settle(visitId, checkInData.checkOut);

export const undoVisit = async (visitId: unknown): Promise<ActionResult<DeskVisit>> =>
  settle(visitId, checkInData.undo);
