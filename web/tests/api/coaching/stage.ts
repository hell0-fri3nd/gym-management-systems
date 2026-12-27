import {
  createOnce,
  findFreeTime,
  keepAvailability,
  readSlots,
  restoreAvailability,
  saveAvailability,
} from './availability';
import { addDays, addMinutes, HOUR_MS, toDay, toMoment } from './clock';
import {
  clearSales,
  createPackage,
  type Member,
  type Pack,
  type Person,
  readPerson,
  registerMember,
  sellPack,
} from './desk';
import type { AvailableTime } from './schemas';
import { listSessions } from './sessions';

export type Stage = {
  coach: Person;
  member: Member;
  saved: AvailableTime[];
  farSlots: string[];
  soonSlot: string;
  nearSlot: string;
  sellPack: (memberId?: string) => Promise<Pack>;
};

const FAR_SLOTS = 4;

const requireTime = <Value>(value: Value | undefined, name: string): Value => {
  if (value === undefined) throw new Error(`The sample coach has no free time ${name}. Clear their schedule first.`);

  return value;
};

const readFreeSlots = async (coachId: string, from: string, to?: string): Promise<string[]> =>
  (await readSlots(coachId, from, to)).filter((slot) => !slot.is_taken).map((slot) => slot.starts_at);

const findSlots = async (coachId: string, startsAt: Date, minutes: number): Promise<string[]> => {
  const endsAt = addMinutes(startsAt, minutes);
  const slots = await readFreeSlots(coachId, toDay(startsAt));

  return slots.filter((slot) => Date.parse(slot) >= startsAt.getTime() && Date.parse(slot) < endsAt.getTime());
};

const openTimes = async (coachId: string) => {
  const saved = await keepAvailability();
  const { items } = await listSessions('coach', `from_date=${toDay(new Date())}&to_date=${addDays(3)}&size=100`);
  const booked = items.filter(({ status }) => status !== 'cancelled');
  const farDay = addDays(100 + Math.floor(Math.random() * 1000));
  const nearDay = addDays(2);
  const now = Date.now();

  const farAt = requireTime(
    findFreeTime({ from: toMoment(farDay, '00:00'), until: toMoment(farDay, '20:00'), minutes: 240, saved }),
    `for 4 hours on ${farDay}`,
  );
  const nearAt = requireTime(
    findFreeTime({ from: toMoment(nearDay, '00:00'), until: toMoment(nearDay, '23:30'), minutes: 15, saved, booked }),
    `on ${nearDay}`,
  );
  const freeSoon = findFreeTime({
    from: new Date(now + HOUR_MS / 2),
    until: new Date(now + 11 * HOUR_MS),
    minutes: 15,
    saved,
    booked,
  });

  await saveAvailability([
    ...saved,
    createOnce({ startsAt: farAt, minutes: 240, sessionMinutes: 60 }),
    createOnce({ startsAt: nearAt, minutes: 15, sessionMinutes: 15 }),
    ...(freeSoon ? [createOnce({ startsAt: freeSoon, minutes: 15, sessionMinutes: 15 })] : []),
  ]);

  const farSlots = await findSlots(coachId, farAt, 240);
  const [nearSlot] = await findSlots(coachId, nearAt, 15);
  const soonSlots = (await readFreeSlots(coachId, toDay(new Date()), addDays(1))).filter(
    (slot) => Date.parse(slot) >= now + HOUR_MS / 4 && Date.parse(slot) <= now + 11 * HOUR_MS,
  );

  if (farSlots.length !== FAR_SLOTS) throw new Error(`Expected ${FAR_SLOTS} open times on ${farDay}.`);

  return {
    saved,
    farSlots,
    nearSlot: requireTime(nearSlot, `on ${nearDay}`),
    soonSlot: requireTime(soonSlots.at(0), 'in the next 11 hours'),
  };
};

export const openStage = async (): Promise<Stage> => {
  const coach = await readPerson('coach');
  const membership = await createPackage({ kind: 'membership', length: 3650 });
  const coaching = await createPackage({ kind: 'coaching', length: 2 });
  const member = await registerMember({ packageId: membership.id });
  const times = await openTimes(coach.id);

  return {
    coach,
    member,
    ...times,
    sellPack: (memberId = member.id) => sellPack({ memberId, packageId: coaching.id, coachId: coach.id }),
  };
};

export const closeStage = async (): Promise<void> => {
  try {
    await restoreAvailability();
  } finally {
    await clearSales();
  }
};
