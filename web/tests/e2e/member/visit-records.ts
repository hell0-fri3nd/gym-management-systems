import { z } from 'zod';

import { callApi } from '../support/api';

const visitPageSchema = z.object({
  items: z.array(
    z.object({
      id: z.uuid(),
      state: z.string(),
      method: z.string(),
      checked_in_at: z.string().nullable(),
      checked_out_at: z.string().nullable(),
    }),
  ),
  total: z.number(),
});
const summarySchema = z.object({
  month_count: z.number(),
  previous_month_count: z.number(),
  year_count: z.number(),
  longest_weekly_streak: z.number(),
});

export const readVisits = () => callApi('member', '/visits?view=history&size=30', visitPageSchema);

export const readSummary = () => callApi('member', '/visits/summary', summarySchema);

/** The member asks in the app, then Staff approve it. */
export const enterGym = async (): Promise<void> => {
  const { id } = await callApi('member', '/visits/current', z.object({ id: z.uuid() }), { method: 'POST' });

  await callApi('staff', `/visits/${id}/check-in`, z.unknown(), { method: 'POST', data: {} });
};

/** The sample member is one person, so every test starts and ends with them outside the gym. */
export const leaveGym = async (): Promise<void> => {
  const { items } = await readVisits();

  if (items[0]?.state === 'checked_in') await callApi('member', '/visits/current/check-out', z.unknown(), { method: 'POST' });
};
