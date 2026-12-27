'use server';

import { revalidatePath } from 'next/cache';

import { coachingPackData } from '@/data/coaching-pack';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import { getFieldErrors } from '@/lib/validation';
import type { ActionResult } from '@/types/action';
import {
  type PackCoach,
  packCoachInputSchema,
  packIdSchema,
  type PackSale,
  packSaleInputSchema,
} from '@/types/coaching-pack';
import { memberIdSchema } from '@/types/member';

const CHECK_DETAILS = 'Check the details, then try again.';

const SALE_MESSAGES = {
  member_not_found: 'This member no longer exists.',
  package_not_found: 'This package no longer exists. Reload the page and choose another.',
  package_not_on_sale: 'This package is no longer on sale. Reload the page and choose another.',
  permission_denied: 'Only Staff and Admins can sell a coaching pack.',
  rate_limited: 'Too many payments in a short time. Wait 5 minutes, then try again.',
};

const COACH_MESSAGES = {
  coaching_pack_not_found: 'This coaching pack is no longer there. Reload the page.',
  coaching_pack_cancelled: 'This coaching pack was cancelled. Reload the page.',
  permission_denied: 'Only an Admin can change the coach.',
};

export const sellCoachingPack = async (memberId: unknown, input: unknown): Promise<ActionResult<PackSale>> => {
  await getCurrentUser();

  const id = memberIdSchema.safeParse(memberId);
  const parsed = packSaleInputSchema.safeParse(input);

  if (!id.success) return { ok: false, error: SALE_MESSAGES.member_not_found };
  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    const sale = await coachingPackData.sell(id.data, parsed.data);

    revalidatePath(`/members/${id.data}`);
    revalidatePath('/payments');
    return { ok: true, data: sale };
  } catch (error) {
    return toActionFailure(error, SALE_MESSAGES);
  }
};

export const changePackCoach = async (packId: unknown, input: unknown): Promise<ActionResult<PackCoach>> => {
  await getCurrentUser();

  const id = packIdSchema.safeParse(packId);
  const parsed = packCoachInputSchema.safeParse(input);

  if (!id.success) return { ok: false, error: COACH_MESSAGES.coaching_pack_not_found };
  if (!parsed.success) return { ok: false, error: CHECK_DETAILS, fieldErrors: getFieldErrors(parsed.error) };

  try {
    const pack = await coachingPackData.changeCoach(id.data, parsed.data);

    revalidatePath(`/members/${pack.member_user_id}`);
    return { ok: true, data: pack };
  } catch (error) {
    return toActionFailure(error, COACH_MESSAGES);
  }
};
