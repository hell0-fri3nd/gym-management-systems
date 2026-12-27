'use server';

import { revalidatePath } from 'next/cache';

import { visitData } from '@/data/visit';
import { toActionFailure } from '@/lib/errors';
import { getCurrentUser } from '@/lib/session';
import type { ActionFailure } from '@/types/action';
import type { Visit } from '@/types/visit';

const OWN_VISIT_MESSAGES = {
  membership_ended: 'You have no active membership. Go to the front desk to renew or pay for a day pass.',
  visit_already_open: 'Someone is already checked in with your email. Please go to the front desk.',
  visit_not_checked_in: 'You are not checked in yet. Wait for staff to approve you.',
  visit_not_waiting: 'Staff already approved you. Check out instead.',
  visit_not_found: 'This visit already ended. Reload the page.',
  member_not_found: 'Your account can’t check in here. Please go to the front desk.',
  permission_denied: 'Only members can check in here.',
};

const send = async (request: () => Promise<Visit>): Promise<ActionFailure | null> => {
  await getCurrentUser();

  try {
    await request();
    return null;
  } catch (error) {
    return toActionFailure(error, OWN_VISIT_MESSAGES);
  } finally {
    revalidatePath('/dashboard');
    revalidatePath('/visits');
  }
};

export const requestCheckIn = async (): Promise<ActionFailure | null> => send(visitData.requestCheckIn);

export const cancelCheckInRequest = async (): Promise<ActionFailure | null> => send(visitData.cancelRequest);

export const checkOutOwnVisit = async (): Promise<ActionFailure | null> => send(visitData.checkOutOwn);
