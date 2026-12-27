'use server';

import { revalidatePath } from 'next/cache';

import { coachingData } from '@/data/coaching';
import { getGymToday } from '@/lib/clock';
import { createAvailableTimes, formatAvailableTime, isSameTime, overlapsTime } from '@/lib/coaching-availability';
import { ApiError, toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import {
  availabilityFormSchema,
  type AvailableTime,
  availableTimeSchema,
  type CoachingSession,
  reservationSchema,
  sessionIdSchema,
} from '@/types/coaching';

const CHECK_DETAILS = 'Check the details, then try again.';
const SESSION_GONE = 'This session is no longer there. Reload the page.';

const COACHING_MESSAGES = {
  slot_taken: 'Someone already took this time. Pick another one.',
  member_already_booked: 'There is already a session with another coach at this time. Pick another one.',
  slot_not_open: 'The coach is no longer open at this time. Pick another one.',
  no_sessions_left: 'This coaching pack has no sessions left.',
  wrong_coach: 'This coaching pack is for another coach.',
  coaching_pack_cancelled: 'This coaching pack was cancelled.',
  coaching_pack_not_found: 'This coaching pack is no longer there. Reload the page.',
  membership_expired: 'No membership covers this day. Renew it at the front desk first.',
  session_not_started: 'This session has not started yet. Mark it after it starts.',
  session_not_scheduled: 'This session was already marked or cancelled. Reload the page to see it.',
  coaching_session_not_found: SESSION_GONE,
};

const refreshCoaching = () => ['/coaching', '/schedule', '/clients', '/dashboard'].forEach((path) => revalidatePath(path));

const changeSession = async (
  sessionId: unknown,
  change: (id: string) => Promise<CoachingSession>,
): Promise<ActionResult<CoachingSession>> => {
  await getCurrentUser();

  const id = sessionIdSchema.safeParse(sessionId);

  if (!id.success) return { ok: false, error: SESSION_GONE };

  try {
    const session = await change(id.data);

    refreshCoaching();
    return { ok: true, data: session };
  } catch (error) {
    return toActionFailure(error, COACHING_MESSAGES);
  }
};

const toFailure = (result: ActionResult<CoachingSession>): ActionFailure | null => (result.ok ? null : result);

export const completeSession = async (sessionId: unknown): Promise<ActionFailure | null> =>
  toFailure(await changeSession(sessionId, coachingData.complete));

export const missSession = async (sessionId: unknown): Promise<ActionFailure | null> =>
  toFailure(await changeSession(sessionId, coachingData.miss));

export const cancelSession = async (sessionId: unknown): Promise<ActionFailure | null> =>
  toFailure(await changeSession(sessionId, coachingData.cancel));

export const cancelReservation = async (sessionId: unknown): Promise<ActionResult<{ isReturned: boolean }>> => {
  const result = await changeSession(sessionId, coachingData.cancel);

  return result.ok ? { ok: true, data: { isReturned: result.data.is_returned === true } } : result;
};

export const reserveSession = async (reservation: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = reservationSchema.safeParse(reservation);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  try {
    await coachingData.reserve(input.data);
  } catch (error) {
    return toActionFailure(error, COACHING_MESSAGES);
  }

  refreshCoaching();
  return null;
};

const changeAvailability = async (
  change: (saved: AvailableTime[]) => ActionResult<AvailableTime[]>,
): Promise<ActionFailure | null> => {
  try {
    const next = change(await coachingData.getAvailability());

    if (!next.ok) return next;

    await coachingData.replaceAvailability(next.data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 422) {
      return { ok: false, error: error.fieldErrors.availabilities ?? CHECK_DETAILS };
    }

    return toActionFailure(error, {});
  }

  refreshCoaching();
  return null;
};

export const addAvailability = async (form: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = availabilityFormSchema.safeParse(form);

  if (!input.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(input.error) };

  const added = createAvailableTimes(input.data, getGymToday());

  if (added.length === 0) return { ok: false, error: 'This opens no sessions. Pick later days or a longer time.' };

  return changeAvailability((saved) => {
    const clash = saved.find((time) => added.some((other) => overlapsTime(time, other)));

    if (!clash) return { ok: true, data: [...saved, ...added] };

    return {
      ok: false,
      error: `You are already open ${formatAvailableTime(clash)}. Pick other times, or remove those first.`,
    };
  });
};

export const removeAvailability = async (time: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const input = availableTimeSchema.safeParse(time);

  if (!input.success) return { ok: false, error: CHECK_DETAILS };

  return changeAvailability((saved) => ({ ok: true, data: saved.filter((other) => !isSameTime(other, input.data)) }));
};
