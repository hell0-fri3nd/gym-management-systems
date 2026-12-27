import 'server-only';

import { cookies, headers } from 'next/headers';

import { getGymToday } from '@/lib/clock';
import { addDays } from '@/lib/format';
import { isSecureRequest } from '@/lib/session-cookies';

export const VISIT_CODE_COOKIE = 'visit_code';

const ATTEND_PATH = '/attend';

export const createVisitCodeHeader = (visitCode: string): Record<string, string> => ({ 'X-Visit-Code': visitCode });

export const readVisitCode = async (): Promise<string | null> =>
  (await cookies()).get(VISIT_CODE_COOKIE)?.value ?? null;

export const saveVisitCode = async (visitCode: string): Promise<void> => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);

  cookieStore.set({
    name: VISIT_CODE_COOKIE,
    value: visitCode,
    expires: new Date(`${addDays(getGymToday(), 1)}T00:00:00+08:00`),
    httpOnly: true,
    secure: isSecureRequest(requestHeaders),
    sameSite: 'lax',
    path: ATTEND_PATH,
  });
};

export const forgetVisitCode = async (): Promise<void> => {
  (await cookies()).delete({ name: VISIT_CODE_COOKIE, path: ATTEND_PATH });
};
