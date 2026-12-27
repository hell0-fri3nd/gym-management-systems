import { expect, test } from '@playwright/test';

import { TEST_ROLES } from '../../e2e/support/roles';
import { send } from '../support/client';
import { expectError, expectInvalid, MISSING_ID } from '../support/contract';

import { addDays, toMoment } from './clock';
import {
  cancelPayment,
  clearSales,
  createPackage,
  type Member,
  type Pack,
  type Person,
  readPerson,
  registerMember,
  sellPack,
} from './desk';
import { listSessions, tryChange, tryReserve } from './sessions';

const BOOKING = {
  coaching_pack_id: MISSING_ID,
  coach_user_id: MISSING_ID,
  starts_at: '2030-01-01T01:00:00Z',
  type: 'Test session',
};

const INVALID_BOOKINGS = [
  { name: 'an empty kind of session', change: { type: '   ' }, field: 'type' },
  { name: 'a kind over 50 letters', change: { type: 'a'.repeat(51) }, field: 'type' },
  { name: 'a time without a time zone', change: { starts_at: '2030-01-01T01:00:00' }, field: 'starts_at' },
  { name: 'a pack that is not an id', change: { coaching_pack_id: 'pack' }, field: 'coaching_pack_id' },
  { name: 'no coach', change: { coach_user_id: undefined }, field: 'coach_user_id' },
  { name: 'a field the API owns', change: { status: 'done' }, field: 'status' },
];

const INVALID_FILTERS = [
  { query: 'size=101', field: 'size' },
  { query: 'page=0', field: 'page' },
  { query: 'sort=type', field: 'sort' },
  { query: 'status=open', field: 'status' },
  { query: 'from_date=someday', field: 'from_date' },
  { query: 'member_user_id=someone', field: 'member_user_id' },
  { query: 'colour=red', field: 'colour' },
];

test.describe('a booking is refused', () => {
  INVALID_BOOKINGS.forEach(({ name, change, field }) => {
    test(`with ${name}`, async () => {
      expectInvalid(await send('staff', 'POST', '/coaching-sessions', { data: { ...BOOKING, ...change } }), field);
    });
  });

  TEST_ROLES.forEach((role) => {
    test(`with a pack that does not exist, for ${role}`, async () => {
      expectError(await send(role, 'POST', '/coaching-sessions', { data: BOOKING }), 404, 'coaching_pack_not_found');
    });
  });
});

test.describe('a pack that may not be used', () => {
  let coach: Person;
  let member: Member;
  let pack: Pack;

  test.beforeAll(async () => {
    coach = await readPerson('coach');
    const membership = await createPackage({ kind: 'membership', length: 30 });
    const coaching = await createPackage({ kind: 'coaching', length: 1 });
    member = await registerMember({ packageId: membership.id });
    pack = await sellPack({ memberId: member.id, packageId: coaching.id, coachId: coach.id });
  });

  test.afterAll(clearSales);

  test('is refused for another coach, an uncovered day, a closed time and once cancelled', async () => {
    const tomorrow = toMoment(addDays(1), '10:00').getTime();
    const booking = { packId: pack.id, coachId: coach.id, startsAt: new Date(tomorrow + 30_000).toISOString() };

    expectError(await tryReserve('staff', { ...booking, coachId: MISSING_ID }), 409, 'wrong_coach');
    expectError(await tryReserve('staff', { ...booking, startsAt: '2090-01-01T01:00:00Z' }), 409, 'membership_expired');
    expectError(await tryReserve('staff', booking), 409, 'slot_not_open');

    await cancelPayment(pack.paymentId);
    expectError(await tryReserve('staff', booking), 409, 'coaching_pack_cancelled');
    expect((await listSessions('staff', `member_user_id=${member.id}`)).total).toBe(0);
  });
});

test.describe('a session that does not exist', () => {
  TEST_ROLES.forEach((role) => {
    test(`is not cancelled by ${role}`, async () => {
      expectError(await tryChange(role, MISSING_ID, 'cancel'), 404, 'coaching_session_not_found');
      expectInvalid(await tryChange(role, 'session', 'cancel'), 'session_id');
    });
  });

  test('is not marked done or missed by a coach', async () => {
    expectError(await tryChange('coach', MISSING_ID, 'complete'), 404, 'coaching_session_not_found');
    expectError(await tryChange('coach', MISSING_ID, 'miss'), 404, 'coaching_session_not_found');
    expectInvalid(await tryChange('coach', 'session', 'complete'), 'session_id');
    expectInvalid(await tryChange('coach', 'session', 'miss'), 'session_id');
  });
});

test.describe('the list', () => {
  test('shows a member and a coach only their own sessions', async () => {
    const [member, coach] = await Promise.all([readPerson('member'), readPerson('coach')]);
    const [ofMember, ofCoach] = await Promise.all([
      listSessions('member', 'size=100'),
      listSessions('coach', 'size=100'),
    ]);

    ofMember.items.forEach((session) => expect(session.member_user_id).toBe(member.id));
    ofCoach.items.forEach((session) => expect(session.coach_user_id).toBe(coach.id));
  });

  INVALID_FILTERS.forEach(({ query, field }) => {
    test(`refuses ${query}`, async () => {
      expectInvalid(await send('staff', 'GET', `/coaching-sessions?${query}`), field);
    });
  });
});
