import { expect } from '@playwright/test';
import { z } from 'zod';

import { expectStatus, read, send } from '../support/client';

import { sellMembership } from './members';
import { bellSchema, type Notification, personSchema } from './schemas';

type PreparedNotice = {
  notice?: Notification;
  isNew: boolean;
  reason: string;
};

const EXPECTED_REFUSALS = ['outside_reminder_hours', 'already_renewed', 'no_channel', 'rate_limited'];

const memberSchema = z.object({ membership: z.unknown().nullable() });
const refusalSchema = z.object({ error: z.object({ code: z.string() }) });

export const readBell = (query = '?size=100') => read('member', 'GET', `/notifications${query}`, bellSchema);

const requireMembership = async (memberId: string): Promise<void> => {
  const { membership } = await read('admin', 'GET', `/members/${memberId}`, memberSchema);

  if (membership === null) await sellMembership(memberId);
};

export const prepareNotice = async (): Promise<PreparedNotice> => {
  const member = await read('member', 'GET', '/auth/me', personSchema);

  await requireMembership(member.id);

  const before = await readBell();
  const answer = await send('staff', 'POST', `/members/${member.id}/remind`);

  if (answer.status !== 200) {
    expect([409, 429], `${answer.call} answered ${answer.status}: ${answer.text}`).toContain(answer.status);

    const { code } = refusalSchema.parse(answer.body).error;
    expect(EXPECTED_REFUSALS).toContain(code);

    return {
      notice: before.items.at(0),
      isNew: false,
      reason: `The sample member could not be reminded (${code}).`,
    };
  }

  expectStatus(answer, 200);

  const known = new Set(before.items.map(({ id }) => id));
  const after = await readBell();
  const notice = after.items.find(({ id, kind }) => kind === 'renewal_reminder' && !known.has(id));

  return {
    notice: notice ?? before.items.at(0),
    isNew: notice !== undefined,
    reason: 'Reminders in the app are turned off in the reminder settings.',
  };
};
