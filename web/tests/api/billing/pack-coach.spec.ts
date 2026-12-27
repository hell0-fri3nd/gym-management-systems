import { expect, test } from '@playwright/test';
import { z } from 'zod';

import { createTestPerson } from '../../e2e/support/people';
import { getRegistration, readSignedIn, type RegisteredMember, registerMember } from '../members/registration';
import { read, send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { createPackage, hideTestPackages } from './packages';
import { listPacks, sellPack } from './sales';
import { coachingPackSchema } from './schemas';

const accountSchema = z.object({ id: z.uuid(), name: z.string(), is_active: z.boolean() });

let member: RegisteredMember;
let packPath: string;
let packId: string | null;
let oldCoach: z.infer<typeof accountSchema> | undefined;

const createCoach = () => {
  const { name, email, contactNumber } = createTestPerson('Coach');

  return read('admin', 'POST', '/users', accountSchema, {
    status: 201,
    data: { name, email, contact_number: contactNumber, roles: ['coach'] },
  });
};

const turnOff = (id: string) =>
  read('admin', 'PATCH', `/users/${id}`, accountSchema, { data: { is_active: false } });

test.beforeAll(async () => {
  const monthly = await createPackage();
  const coaching = await createPackage({ kind: 'coaching', length: 6 });
  const coach = await createCoach();
  oldCoach = coach;
  member = await registerMember(getRegistration(monthly.id));
  packId = (await sellPack(member.id, coaching.id, coach.id)).coaching_pack_id;
  packPath = `/coaching-packs/${packId}`;
});

test.afterAll(async () => {
  if (oldCoach) await turnOff(oldCoach.id);
  await hideTestPackages();
});

test('gives a pack to another active coach, and to no one else', async () => {
  const [coach, staff] = await Promise.all([readSignedIn('coach'), readSignedIn('staff')]);
  const before = (await listPacks(member.id)).items[0];
  expect(before).toMatchObject({ id: packId, coach_user_id: oldCoach?.id, coach_name: oldCoach?.name });

  const refused = await send('admin', 'PATCH', packPath, { data: { coach_user_id: staff.id } });
  expectInvalid(refused, 'coach_user_id');
  expectError(refused, 422, 'coach_not_available');

  const changed = await read('admin', 'PATCH', packPath, coachingPackSchema, { data: { coach_user_id: coach.id } });
  expect(changed).toMatchObject({
    id: packId,
    member_user_id: member.id,
    coach_user_id: coach.id,
    coach_name: coach.name,
    session_count: 6,
    is_cancelled: false,
  });
  expect((await listPacks(member.id)).items).toEqual([
    { ...before, coach_user_id: coach.id, coach_name: coach.name },
  ]);
});

test('refuses a coach whose account is turned off', async () => {
  const coach = await createCoach();
  expect((await turnOff(coach.id)).is_active).toBe(false);

  const answer = await send('admin', 'PATCH', packPath, { data: { coach_user_id: coach.id } });

  expectInvalid(answer, 'coach_user_id');
  expectError(answer, 422, 'coach_not_available');
});

test('does not find an unknown pack', async () => {
  const coach = await readSignedIn('coach');
  const answer = await send('admin', 'PATCH', `/coaching-packs/${MISSING_ID}`, { data: { coach_user_id: coach.id } });

  expectError(answer, 404, 'coaching_pack_not_found');
});

test('refuses a change without a coach, or of anything else', async () => {
  expectInvalid(await send('admin', 'PATCH', packPath, { data: {} }), 'coach_user_id');

  const data = { coach_user_id: MISSING_ID, session_count: 99 };
  expectInvalid(await send('admin', 'PATCH', packPath, { data }), 'session_count');
});
