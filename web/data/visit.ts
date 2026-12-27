import 'server-only';

import { apiFetch } from '@/data/api-client';
import { NotFoundError } from '@/lib/errors';
import { toQueryString } from '@/lib/query';
import { createVisitCodeHeader } from '@/lib/visit-code';
import { type DeskVisitPage, deskVisitPageSchema } from '@/types/check-in';
import {
  type AttendanceFilters,
  type AttendForm,
  type AttendVisit,
  type AttendVisitCreated,
  attendVisitCreatedSchema,
  attendVisitSchema,
  type Visit,
  type VisitPage,
  visitPageSchema,
  visitSchema,
  type VisitSummary,
  visitSummarySchema,
} from '@/types/visit';

export const VISIT_PAGE_SIZE = 30;

const OWN_VISIT_PATH = '/visits/current';
const CURRENT_VISIT_PATH = '/public/visits/current';

const nullWhenNotFound = (error: unknown) => {
  if (error instanceof NotFoundError) return null;
  throw error;
};

export const visitData = {
  listForMember: (memberId: string, page: number): Promise<VisitPage> =>
    apiFetch(`/visits${toQueryString({ view: 'history', person_id: memberId, page, size: VISIT_PAGE_SIZE })}`, {
      schema: visitPageSchema,
    }),

  listForDesk: ({ from, to, page }: AttendanceFilters): Promise<DeskVisitPage> =>
    apiFetch(
      `/visits${toQueryString({ view: 'history', date_from: from, date_to: to, page, size: VISIT_PAGE_SIZE })}`,
      { schema: deskVisitPageSchema },
    ),

  getSummary: (): Promise<VisitSummary> => apiFetch('/visits/summary', { schema: visitSummarySchema }),

  findOwn: (): Promise<Visit | null> => apiFetch(OWN_VISIT_PATH, { schema: visitSchema }).catch(nullWhenNotFound),

  requestCheckIn: (): Promise<Visit> => apiFetch(OWN_VISIT_PATH, { method: 'POST', schema: visitSchema }),

  cancelRequest: (): Promise<Visit> => apiFetch(`${OWN_VISIT_PATH}/cancel`, { method: 'POST', schema: visitSchema }),

  checkOutOwn: (): Promise<Visit> =>
    apiFetch(`${OWN_VISIT_PATH}/check-out`, { method: 'POST', schema: visitSchema }),

  sendForm: (form: AttendForm): Promise<AttendVisitCreated> =>
    apiFetch('/public/visits', {
      method: 'POST',
      body: form,
      schema: attendVisitCreatedSchema,
      isPublic: true,
    }),

  findCurrent: (visitCode: string): Promise<AttendVisit | null> =>
    apiFetch(CURRENT_VISIT_PATH, {
      headers: createVisitCodeHeader(visitCode),
      schema: attendVisitSchema,
      isPublic: true,
    }).catch(nullWhenNotFound),

  checkOutCurrent: (visitCode: string): Promise<AttendVisit | null> =>
    apiFetch(`${CURRENT_VISIT_PATH}/check-out`, {
      method: 'POST',
      headers: createVisitCodeHeader(visitCode),
      schema: attendVisitSchema,
      isPublic: true,
    }).catch(nullWhenNotFound),
};
