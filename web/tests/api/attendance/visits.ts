import { type ApiAnswer, read, send } from '../support/client';
import { createPageSchema } from '../support/contract';

import { type Visit, visitSchema } from './schemas';

type VisitAction = 'check-in' | 'check-out' | 'undo';
type VisitView = 'waiting' | 'done_today';

const PAGE_SIZE = 100;

const startedIds = new Set<string>();

export const visitPageSchema = createPageSchema(visitSchema);

export const trackVisit = (visit: Visit): Visit => {
  startedIds.add(visit.id);

  return visit;
};

export const undoOpenVisits = async (): Promise<void> => {
  for (const id of startedIds) await send('staff', 'POST', `/visits/${id}/undo`);

  startedIds.clear();
};

export const startVisit = async (data: Record<string, unknown>): Promise<Visit> =>
  trackVisit(await read('staff', 'POST', '/visits', visitSchema, { status: 201, data }));

export const sendAction = (id: string, action: VisitAction, data?: Record<string, unknown>): Promise<ApiAnswer> =>
  send('staff', 'POST', `/visits/${id}/${action}`, { data: action === 'check-in' ? (data ?? {}) : undefined });

export const settle = (id: string, action: VisitAction, data?: Record<string, unknown>): Promise<Visit> =>
  read('staff', 'POST', `/visits/${id}/${action}`, visitSchema, {
    data: action === 'check-in' ? (data ?? {}) : undefined,
  });

export const listVisits = async (view: VisitView): Promise<Visit[]> => {
  const items: Visit[] = [];

  for (let page = 1, total = 1; items.length < total; page += 1) {
    const path = `/visits?view=${view}&size=${PAGE_SIZE}&page=${page}`;
    const answer = await read('staff', 'GET', path, visitPageSchema);

    if (answer.items.length === 0) break;

    items.push(...answer.items);
    total = answer.total;
  }

  return items;
};

export const readHistory = (personId: string, query = '') =>
  read('staff', 'GET', `/visits?view=history&person_id=${personId}${query}`, visitPageSchema);

export const listIds = (visits: readonly { id: string }[]): string[] => visits.map(({ id }) => id);
