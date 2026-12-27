import { expect, test } from '@playwright/test';

import { expectError } from '../support/contract';

import { createOnce } from './availability';
import { addDays, toMoment } from './clock';
import { clearSales, createPackage, readSessionsLeft, registerMember, sellPack } from './desk';
import { closeCoaches, createCoach, getLinkSecret, NO_LINK_SECRET, openCoachTimes } from './new-coach';
import { cancel, listSessions, reserve, tryReserve } from './sessions';

test.afterAll(async () => {
  try {
    await clearSales();
  } finally {
    await closeCoaches();
  }
});

test('a member cannot have two sessions at once, even with different coaches', async () => {
  test.skip(!getLinkSecret(), NO_LINK_SECRET);
  test.slow();

  const day = addDays(30);
  const [firstTime, overlappingTime, laterTime] = ['09:00', '09:30', '10:30'].map((clock) => toMoment(day, clock));
  const [firstCoach, secondCoach] = [await createCoach(), await createCoach()];

  await openCoachTimes(firstCoach, [createOnce({ startsAt: firstTime, minutes: 60, sessionMinutes: 60 })]);
  await openCoachTimes(secondCoach, [createOnce({ startsAt: overlappingTime, minutes: 120, sessionMinutes: 60 })]);

  const membership = await createPackage({ kind: 'membership', length: 60 });
  const coaching = await createPackage({ kind: 'coaching', length: 2 });
  const member = await registerMember({ packageId: membership.id });
  const firstPack = await sellPack({ memberId: member.id, packageId: coaching.id, coachId: firstCoach.id });
  const secondPack = await sellPack({ memberId: member.id, packageId: coaching.id, coachId: secondCoach.id });
  const overlapping = { packId: secondPack.id, coachId: secondCoach.id, startsAt: overlappingTime.toISOString() };

  const booked = await reserve('staff', {
    packId: firstPack.id,
    coachId: firstCoach.id,
    startsAt: firstTime.toISOString(),
  });

  expectError(await tryReserve('staff', overlapping), 409, 'member_already_booked');
  expect(await readSessionsLeft(member.id, secondPack.id)).toBe(2);
  expect((await listSessions('staff', `member_user_id=${member.id}`)).items).toEqual([booked]);

  const later = await reserve('staff', { ...overlapping, startsAt: laterTime.toISOString() });
  expect(later.coach_user_id).toBe(secondCoach.id);

  await cancel('staff', booked.id);
  const moved = await reserve('staff', overlapping);
  expect(moved).toMatchObject({ member_user_id: member.id, status: 'scheduled' });

  await cancel('staff', later.id);
  await cancel('staff', moved.id);
});
