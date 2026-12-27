'use server';

import { revalidatePath } from 'next/cache';

import { memberData } from '@/data/member';
import { getGymToday } from '@/lib/clock';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure, ActionResult } from '@/types/action';
import {
  createMemberDetailsSchema,
  createRegisterInputSchema,
  memberIdSchema,
  type MembershipSale,
  type RegisteredMember,
  type ReminderDelivery,
  renewInputSchema,
} from '@/types/member';

const CHECK_DETAILS = 'Check the details, then try again.';
const MEMBER_NOT_FOUND = 'This member no longer exists.';

const MEMBER_MESSAGES = {
  email_taken: 'Another account already uses this email.',
  contact_number_taken: 'Another account already uses this contact number.',
  member_not_found: MEMBER_NOT_FOUND,
  permission_denied: 'Only an Admin can change the details of someone who also works at the gym.',
};

const SALE_MESSAGES = {
  email_taken: 'Another account already uses this email. Go back to the member details to change it.',
  contact_number_taken: 'Another account already uses this contact number. Go back to the member details to change it.',
  member_not_found: MEMBER_NOT_FOUND,
  package_not_found: 'This package no longer exists. Go back and choose another.',
  package_not_on_sale: 'This package is no longer on sale. Go back and choose another.',
  membership_overlap: 'This member already has a membership on the start date. Reload the page to see the new dates.',
  permission_denied: 'Only Staff and Admins can record a payment.',
  rate_limited: 'Too many payments in a short time. Wait 5 minutes, then try again.',
};

const REMINDER_MESSAGES = {
  member_not_found: MEMBER_NOT_FOUND,
  account_turned_off: "This member's account is turned off.",
  reminders_stopped: 'This member stopped reminders.',
  no_membership: 'This member has no membership to renew.',
  already_renewed: 'This member has already renewed.',
  no_channel: 'No reminder channel reaches this member.',
  outside_reminder_hours: 'Reminders can be sent only from 8 AM to 8 PM.',
  permission_denied: 'Only Staff and Admins can send a reminder.',
  rate_limited: 'This member got too many reminders. Wait an hour, then try again.',
};

export const registerMember = async (input: unknown): Promise<ActionResult<RegisteredMember>> => {
  await getCurrentUser();

  const parsed = createRegisterInputSchema(getGymToday()).safeParse(input);

  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    const member = await memberData.register(parsed.data);

    revalidatePath('/members');
    return { ok: true, data: member };
  } catch (error) {
    return toActionFailure(error, SALE_MESSAGES);
  }
};

export const updateMember = async (memberId: unknown, details: unknown): Promise<ActionFailure | null> => {
  await getCurrentUser();

  const id = memberIdSchema.safeParse(memberId);
  const parsed = createMemberDetailsSchema(getGymToday()).safeParse(details);

  if (!id.success) return { ok: false, error: MEMBER_NOT_FOUND };
  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    await memberData.update(id.data, parsed.data);
  } catch (error) {
    return toActionFailure(error, MEMBER_MESSAGES);
  }

  revalidatePath('/members');
  revalidatePath(`/members/${id.data}`);
  return null;
};

export const renewMembership = async (memberId: unknown, input: unknown): Promise<ActionResult<MembershipSale>> => {
  await getCurrentUser();

  const id = memberIdSchema.safeParse(memberId);
  const parsed = renewInputSchema.safeParse(input);

  if (!id.success) return { ok: false, error: MEMBER_NOT_FOUND };
  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    const sale = await memberData.renew(id.data, parsed.data);

    revalidatePath('/members');
    revalidatePath(`/members/${id.data}`);
    return { ok: true, data: sale };
  } catch (error) {
    return toActionFailure(error, SALE_MESSAGES);
  }
};

export const remindMember = async (memberId: unknown): Promise<ActionResult<ReminderDelivery[]>> => {
  await getCurrentUser();

  const id = memberIdSchema.safeParse(memberId);

  if (!id.success) return { ok: false, error: MEMBER_NOT_FOUND };

  try {
    return { ok: true, data: await memberData.remind(id.data) };
  } catch (error) {
    return toActionFailure(error, REMINDER_MESSAGES);
  }
};
