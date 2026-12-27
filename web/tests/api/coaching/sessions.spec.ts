import { expect, test } from '@playwright/test';

import { expectError } from '../support/contract';

import { createOnce, findFreeTime, readAvailability, readSlots, saveAvailability } from './availability';
import { addDays, toDay, toMoment } from './clock';
import { hasMembershipOn, readPerson, readSessionsLeft, renewMembership } from './desk';
import { sessionSchema } from './schemas';
import { cancel, findClient, listSessions, reserve, tryChange, tryReserve } from './sessions';
import { closeStage, openStage, type Stage } from './stage';

let stage: Stage;

const isTaken = async (startsAt: string): Promise<boolean | undefined> => {
  const slots = await readSlots(stage.coach.id, toDay(new Date(startsAt)));

  return slots.find(({ starts_at: start }) => start === startsAt)?.is_taken;
};

test.beforeAll(async () => {
  test.setTimeout(60_000);
  stage = await openStage();
});

test.afterAll(async () => {
  test.setTimeout(60_000);
  await closeStage();
});

test('saved times replace the whole set and open slots of the session length', async () => {
  const before = await readAvailability();
  const day = addDays(60);
  const search = { from: toMoment(day, '00:00'), until: toMoment(day, '21:00'), minutes: 105, saved: before };
  const startsAt = findFreeTime(search);

  if (!startsAt) throw new Error(`The sample coach has no free time on ${day}.`);

  const extra = createOnce({ startsAt, minutes: 105, sessionMinutes: 45 });
  const starts = [0, 45].map((minutes) => startsAt.getTime() + minutes * 60_000);
  const readStarts = async () =>
    (await readSlots(stage.coach.id, day))
      .filter(({ ends_at: end }) => Date.parse(end) > startsAt.getTime())
      .filter(({ starts_at: start }) => Date.parse(start) < startsAt.getTime() + 105 * 60_000)
      .map(({ starts_at: start }) => Date.parse(start));

  try {
    const answer = await saveAvailability([...before, extra]);
    expect(answer).toHaveLength(before.length + 1);
    expect(answer).toContainEqual(extra);
    expect(await readAvailability()).toEqual(answer);
    expect(await readStarts()).toEqual(starts);
  } finally {
    await saveAvailability(before);
  }

  expect(await readAvailability()).toEqual(before);
  expect(await readStarts()).toEqual([]);
});

test('staff reserve an open time for a member, and nobody can take it again', async () => {
  const [startsAt] = stage.farSlots;
  const { id: packId } = await stage.sellPack();
  const booking = { packId, coachId: stage.coach.id, startsAt, type: '  Test mobility  ' };
  expect(await isTaken(startsAt)).toBe(false);

  const answer = await tryReserve('staff', booking);
  expect(answer.status, answer.text).toBe(201);
  expect(answer.headers.location).toBe('/api/v1/coaching-sessions');

  const session = sessionSchema.parse(answer.body);
  expect(session).toMatchObject({
    coaching_pack_id: packId,
    coach_user_id: stage.coach.id,
    coach_name: stage.coach.name,
    member_user_id: stage.member.id,
    member_name: stage.member.name,
    starts_at: startsAt,
    type: 'Test mobility',
    status: 'scheduled',
    cancelled_at: null,
    is_returned: null,
  });
  expect(Date.parse(session.ends_at) - Date.parse(startsAt)).toBe(3_600_000);
  expect(await isTaken(startsAt)).toBe(true);
  expect(await readSessionsLeft(stage.member.id, packId)).toBe(1);
  expect((await listSessions('staff', `member_user_id=${stage.member.id}&status=scheduled`)).items).toEqual([session]);

  expectError(await tryReserve('staff', booking), 409, 'slot_taken');

  const cancelled = await cancel('staff', session.id);
  expect(cancelled).toMatchObject({ id: session.id, status: 'cancelled', is_returned: true });
  expect(cancelled.cancelled_at).not.toBeNull();
  expect(await isTaken(startsAt)).toBe(false);
  expect(await readSessionsLeft(stage.member.id, packId)).toBe(2);
  expectError(await tryChange('staff', session.id, 'cancel'), 409, 'session_not_scheduled');
});

test('a coach books a client until no sessions are left, then lists them by day and status', async () => {
  const [first, second, third] = stage.farSlots;
  const { id: packId } = await stage.sellPack();
  const before = await findClient(stage.member.id);
  expect(before).toMatchObject({ name: stage.member.name, membership_status: 'active' });

  const booking = { packId, coachId: stage.coach.id };
  const early = await reserve('coach', { ...booking, startsAt: first });
  const late = await reserve('coach', { ...booking, startsAt: second });
  expectError(await tryReserve('coach', { ...booking, startsAt: third }), 409, 'no_sessions_left');
  expect(await readSessionsLeft(stage.member.id, packId)).toBe(0);
  expect((await findClient(stage.member.id))?.sessions_left).toBe((before?.sessions_left ?? 0) - 2);

  const day = toDay(new Date(first));
  const query = `member_user_id=${stage.member.id}&status=scheduled&from_date=${day}&to_date=${day}`;
  expect((await listSessions('coach', `${query}&sort=starts_at`)).items).toEqual([early, late]);
  expect((await listSessions('coach', query)).items).toEqual([late, early]);
  expect(await listSessions('coach', `${query}&size=1&page=2`)).toEqual({ items: [early], page: 2, size: 1, total: 2 });
  expect((await listSessions('coach', `member_user_id=${stage.member.id}&to_date=${addDays(30)}`)).items).toEqual([]);

  await cancel('coach', early.id);
  await cancel('coach', late.id);
  expect((await listSessions('coach', query)).items).toEqual([]);
  expect((await findClient(stage.member.id))?.sessions_left).toBe(before?.sessions_left);
});

test('cancelling less than 12 hours ahead uses the session, unless the coach cancels', async () => {
  const { id: packId } = await stage.sellPack();
  const booking = { packId, coachId: stage.coach.id, startsAt: stage.soonSlot };

  const byCoach = await reserve('staff', booking);
  expect(await cancel('coach', byCoach.id)).toMatchObject({ status: 'cancelled', is_returned: true });
  expect(await readSessionsLeft(stage.member.id, packId)).toBe(2);

  const byStaff = await reserve('staff', booking);
  expect(await cancel('staff', byStaff.id)).toMatchObject({ status: 'cancelled', is_returned: false });
  expect(await readSessionsLeft(stage.member.id, packId)).toBe(1);
});

test('a session is not marked done or missed before it starts, or after it is cancelled', async () => {
  const { id: packId } = await stage.sellPack();
  const session = await reserve('staff', { packId, coachId: stage.coach.id, startsAt: stage.farSlots[3] });

  expectError(await tryChange('coach', session.id, 'complete'), 409, 'session_not_started');
  expectError(await tryChange('coach', session.id, 'miss'), 409, 'session_not_started');
  expect((await listSessions('coach', `member_user_id=${stage.member.id}&status=scheduled`)).items).toEqual([session]);

  await cancel('staff', session.id);
  expectError(await tryChange('coach', session.id, 'complete'), 409, 'session_not_scheduled');
  expectError(await tryChange('coach', session.id, 'miss'), 409, 'session_not_scheduled');
});

test('a member reserves and cancels their own session, and never reaches the one of another member', async () => {
  const me = await readPerson('member');
  const day = toDay(new Date(stage.nearSlot));

  if (!(await hasMembershipOn(me.id, day))) await renewMembership(me.id);

  const [own, other] = [await stage.sellPack(me.id), await stage.sellPack()];
  const coachId = stage.coach.id;
  const startsAt = stage.farSlots[3];
  const session = await reserve('member', { packId: own.id, coachId, startsAt: stage.nearSlot });
  const hidden = await reserve('staff', { packId: other.id, coachId, startsAt });

  expect(session).toMatchObject({ member_user_id: me.id, starts_at: stage.nearSlot, status: 'scheduled' });
  expect((await listSessions('member', `from_date=${day}&to_date=${day}&size=100`)).items).toContainEqual(session);

  expectError(await tryReserve('member', { packId: other.id, coachId, startsAt }), 404, 'coaching_pack_not_found');
  expectError(await tryChange('member', hidden.id, 'cancel'), 404, 'coaching_session_not_found');
  expect((await listSessions('member', `member_user_id=${stage.member.id}`)).items).toEqual([]);

  expect(await cancel('member', session.id)).toMatchObject({ status: 'cancelled', is_returned: true });
  expect(await readSessionsLeft(me.id, own.id)).toBe(2);
  expect(await cancel('staff', hidden.id)).toMatchObject({ status: 'cancelled', is_returned: true });
});
