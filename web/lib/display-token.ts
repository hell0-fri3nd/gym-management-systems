import 'server-only';

import { cookies, headers } from 'next/headers';

import { isSecureRequest } from '@/lib/session-cookies';
import type { GymQrDisplay } from '@/types/gym-qr';

export const DISPLAY_COOKIE = 'display_token';
export const QR_PATH = '/qr';

export const readDisplayToken = async (): Promise<string | null> =>
  (await cookies()).get(DISPLAY_COOKIE)?.value ?? null;

export const saveDisplayToken = async ({
  display_token: value,
  expires_at: expiresAt,
}: GymQrDisplay): Promise<void> => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);

  cookieStore.set({
    name: DISPLAY_COOKIE,
    value,
    expires: new Date(expiresAt),
    httpOnly: true,
    secure: isSecureRequest(requestHeaders),
    sameSite: 'lax',
    path: QR_PATH,
  });
};
