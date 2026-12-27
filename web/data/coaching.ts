import 'server-only';

import { fetchAllItems } from '@/data/all-items';
import { apiFetch } from '@/data/api-client';
import { toQueryString } from '@/lib/query';
import {
  availabilitySchema,
  type AvailableTime,
  type Coach,
  type CoachClient,
  type CoachClientPage,
  coachClientPageSchema,
  type CoachingPack,
  coachingPackPageSchema,
  type CoachingSession,
  type CoachingSessionPage,
  coachingSessionPageSchema,
  coachingSessionSchema,
  coachPageSchema,
  type Reservation,
  type Slot,
  slotListSchema,
} from '@/types/coaching';
import { MAX_PAGE_SIZE } from '@/types/page';

type DayRange = {
  from_date: string;
  to_date: string;
};

export const CLIENT_PAGE_SIZE = 10;
export const SESSION_PAGE_SIZE = 20;

const CLIENTS_PATH = '/coaches/me/clients';
const SESSIONS_PATH = '/coaching-sessions';
const AVAILABILITY_PATH = '/coaches/me/availability';

const changeSession = (sessionId: string, change: 'cancel' | 'complete' | 'miss'): Promise<CoachingSession> =>
  apiFetch(`/coaching-sessions/${sessionId}/${change}`, { method: 'POST', schema: coachingSessionSchema });

const readSessionPage = (range: DayRange, page: number) =>
  apiFetch(`/coaching-sessions${toQueryString({ ...range, sort: 'starts_at', size: MAX_PAGE_SIZE, page })}`, {
    schema: coachingSessionPageSchema,
  });

export const coachingData = {
  listCoaches: (): Promise<Coach[]> => fetchAllItems('/coaches', coachPageSchema),

  listSlots: (coachId: string, range: DayRange): Promise<Slot[]> =>
    apiFetch(`/coaches/${coachId}/slots${toQueryString(range)}`, { schema: slotListSchema }),

  listClients: (): Promise<CoachClient[]> => fetchAllItems(CLIENTS_PATH, coachClientPageSchema),

  listClientPage: (page: number): Promise<CoachClientPage> =>
    apiFetch(`${CLIENTS_PATH}${toQueryString({ page, size: CLIENT_PAGE_SIZE })}`, { schema: coachClientPageSchema }),

  listPacks: (memberId: string): Promise<CoachingPack[]> =>
    fetchAllItems(`/members/${memberId}/coaching-packs`, coachingPackPageSchema, { sort: 'created_at' }),

  listMemberSessionPage: (memberId: string, page: number): Promise<CoachingSessionPage> => {
    const query = toQueryString({ member_user_id: memberId, sort: '-starts_at', size: SESSION_PAGE_SIZE, page });

    return apiFetch(`${SESSIONS_PATH}${query}`, { schema: coachingSessionPageSchema });
  },

  listBookedSessions: (memberId: string, fromDate: string): Promise<CoachingSession[]> =>
    fetchAllItems(SESSIONS_PATH, coachingSessionPageSchema, {
      member_user_id: memberId,
      status: 'scheduled',
      from_date: fromDate,
      sort: 'starts_at',
    }),

  listSessionsBetween: async (range: DayRange): Promise<CoachingSession[]> => {
    const { items, total } = await readSessionPage(range, 1);
    const otherPageCount = Math.max(0, Math.ceil(total / MAX_PAGE_SIZE) - 1);
    const others = await Promise.all(
      Array.from({ length: otherPageCount }, (_, position) => readSessionPage(range, position + 2)),
    );

    return [...items, ...others.flatMap((page) => page.items)];
  },

  getAvailability: async (): Promise<AvailableTime[]> => {
    const { availabilities } = await apiFetch(AVAILABILITY_PATH, { schema: availabilitySchema });

    return availabilities;
  },

  replaceAvailability: async (availabilities: AvailableTime[]): Promise<void> => {
    await apiFetch(AVAILABILITY_PATH, { method: 'PUT', body: { availabilities }, schema: availabilitySchema });
  },

  reserve: (reservation: Reservation): Promise<CoachingSession> =>
    apiFetch('/coaching-sessions', { method: 'POST', body: reservation, schema: coachingSessionSchema }),

  cancel: (sessionId: string): Promise<CoachingSession> => changeSession(sessionId, 'cancel'),
  complete: (sessionId: string): Promise<CoachingSession> => changeSession(sessionId, 'complete'),
  miss: (sessionId: string): Promise<CoachingSession> => changeSession(sessionId, 'miss'),
};
