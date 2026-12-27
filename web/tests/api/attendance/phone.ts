import { type ApiAnswer, read, send } from '../support/client';

import { readGymQr } from './gym-qr';
import type { toGuest } from './people';
import { phoneVisitSchema, sentFormSchema, type Visit } from './schemas';
import { listVisits, trackVisit } from './visits';

type Form = ReturnType<typeof toGuest> & { qr_code?: string };

export const CODE_ENDPOINTS = [
  { method: 'GET', path: '/public/visits/current' },
  { method: 'GET', path: '/public/visits/current/events' },
  { method: 'POST', path: '/public/visits/current/check-out' },
] as const;

export const withCode = (code: string): Record<string, string> => ({ 'X-Visit-Code': code });

export const sendForm = (form: Form) =>
  read('nobody', 'POST', '/public/visits', sentFormSchema, { status: 201, data: form });

export const sendFormAtGym = async (form: Form) => sendForm({ ...form, qr_code: (await readGymQr()).code });

export const readPhone = (code: string) =>
  read('nobody', 'GET', '/public/visits/current', phoneVisitSchema, { headers: withCode(code) });

export const leaveByPhone = (code: string) =>
  read('nobody', 'POST', '/public/visits/current/check-out', phoneVisitSchema, { headers: withCode(code) });

export const sendCode = (endpoint: (typeof CODE_ENDPOINTS)[number], code?: string): Promise<ApiAnswer> =>
  send('nobody', endpoint.method, endpoint.path, { headers: code ? withCode(code) : {} });

export const findVisitsOf = async (email: string): Promise<Visit[]> => {
  const visits = [...(await listVisits('waiting')), ...(await listVisits('done_today'))];
  const byId = new Map(visits.filter((visit) => visit.email === email).map((visit) => [visit.id, visit] as const));

  return [...byId.values()].map(trackVisit);
};

export const findOnlyVisitOf = async (email: string): Promise<Visit> => {
  const [visit, ...others] = await findVisitsOf(email);

  if (!visit || others.length > 0) throw new Error(`Expected one visit of ${email} today.`);

  return visit;
};
