import { createHmac, randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

import { z } from 'zod';

import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';

import { availabilitySchema, type AvailableTime } from './schemas';

export type NewCoach = {
  id: string;
  headers: Record<string, string>;
};

export const NO_LINK_SECRET = 'PASSWORD_LINK_SECRET is not set, so a new coach cannot set a password and sign in.';

const LINK_SECONDS = 60 * 60;

const secretSchema = z.object({ PASSWORD_LINK_SECRET: z.string().optional() });
const accountSchema = z.object({ id: z.uuid(), email: z.string(), contact_number: z.string() });
const tokenSchema = z.object({ access_token: z.string() });

type Account = z.infer<typeof accountSchema>;

const openAccounts = new Set<string>();

export const getLinkSecret = (): string => {
  const path = join(process.cwd(), '..', '.env');
  const saved = existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};

  return secretSchema.parse({ ...saved, ...process.env }).PASSWORD_LINK_SECRET ?? '';
};

const createLinkToken = ({ id, email, contact_number: contactNumber }: Account): string => {
  const expiresAt = Math.floor(Date.now() / 1000) + LINK_SECONDS;
  const signed = `["${id}", ${expiresAt}, null, null, "${email}", "${contactNumber}"]`;
  const signature = createHmac('sha256', getLinkSecret()).update(signed).digest('hex');

  return `${id}.${expiresAt}.${signature}`;
};

export const createCoach = async (): Promise<NewCoach> => {
  const { name, email, contactNumber } = createTestPerson('Coach');
  const account = await read('admin', 'POST', '/users', accountSchema, {
    status: 201,
    data: { name, email, contact_number: contactNumber, roles: ['coach'] },
  });
  openAccounts.add(account.id);

  const password = randomUUID();
  const data = { token: createLinkToken(account), password };
  expectStatus(await send('nobody', 'POST', '/auth/password', { data }), 204);

  const { access_token: token } = await read('nobody', 'POST', '/auth/sign-in', tokenSchema, {
    data: { identifier: email, password },
  });

  return { id: account.id, headers: { Authorization: `Bearer ${token}` } };
};

export const openCoachTimes = async (
  { headers }: NewCoach,
  availabilities: readonly AvailableTime[],
): Promise<void> => {
  await read('nobody', 'PUT', '/coaches/me/availability', availabilitySchema, { headers, data: { availabilities } });
};

export const closeCoaches = async (): Promise<void> => {
  for (const id of openAccounts) {
    expectStatus(await send('admin', 'PATCH', `/users/${id}`, { data: { is_active: false } }), 200);
    openAccounts.delete(id);
  }
};
