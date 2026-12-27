import { type ApiAnswer, type Caller, expectStatus, read, send } from '../support/client';
import { createPageSchema } from '../support/contract';

import { clientSchema, type Session, sessionSchema } from './schemas';

type Booking = {
  packId: string;
  coachId: string;
  startsAt: string;
  type?: string;
};

type Action = 'cancel' | 'complete' | 'miss';

const PAGE_SIZE = 100;

export const tryReserve = (
  caller: Caller,
  { packId, coachId, startsAt, type = 'Test session' }: Booking,
): Promise<ApiAnswer> =>
  send(caller, 'POST', '/coaching-sessions', {
    data: { coaching_pack_id: packId, coach_user_id: coachId, starts_at: startsAt, type },
  });

export const reserve = async (caller: Caller, booking: Booking): Promise<Session> => {
  const answer = await tryReserve(caller, booking);

  expectStatus(answer, 201);

  return sessionSchema.parse(answer.body);
};

export const tryChange = (caller: Caller, id: string, action: Action): Promise<ApiAnswer> =>
  send(caller, 'POST', `/coaching-sessions/${id}/${action}`);

export const cancel = (caller: Caller, id: string): Promise<Session> =>
  read(caller, 'POST', `/coaching-sessions/${id}/cancel`, sessionSchema);

export const listSessions = (caller: Caller, query: string) =>
  read(caller, 'GET', `/coaching-sessions?${query}`, createPageSchema(sessionSchema));

export const findClient = async (memberId: string) => {
  const pageSchema = createPageSchema(clientSchema);

  for (let page = 1; ; page += 1) {
    const answer = await read('coach', 'GET', `/coaches/me/clients?size=${PAGE_SIZE}&page=${page}`, pageSchema);
    const client = answer.items.find(({ member_user_id: id }) => id === memberId);

    if (client || page * PAGE_SIZE >= answer.total) return client;
  }
};
