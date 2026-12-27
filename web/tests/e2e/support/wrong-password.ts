import { z } from 'zod';

import { callApi } from './api';
import type { TestRole } from './roles';

const MOST_WRONG_TRIES = 3;
const WINDOW_MS = 15 * 60_000;

const personSchema = z.object({ id: z.uuid() });
const eventPageSchema = z.object({ items: z.array(z.object({ occurred_at: z.string() })) });

export const TOO_MANY_TRIES =
  'This account gave 3 wrong passwords in the last 15 minutes. The API stops it at 5, and that would fail other tests.';

export const canTryWrongPassword = async (role: TestRole): Promise<boolean> => {
  const { id } = await callApi(role, '/auth/me', personSchema);
  const path = `/audit-events?action=password.confirm&outcome=failure&actor_id=${id}&size=${MOST_WRONG_TRIES}`;
  const { items } = await callApi('admin', path, eventPageSchema);
  const recent = items.filter(({ occurred_at: occurredAt }) => Date.parse(occurredAt) > Date.now() - WINDOW_MS);

  return recent.length < MOST_WRONG_TRIES;
};
