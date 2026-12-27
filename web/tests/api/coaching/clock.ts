const MANILA = 'Asia/Manila';

export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

export const toDay = (moment: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: MANILA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(moment);

export const toClock = (moment: Date): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: MANILA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(moment);

export const toMoment = (day: string, clock: string): Date => new Date(`${day}T${clock}:00+08:00`);

export const addDays = (days: number): string => toDay(new Date(Date.now() + days * DAY_MS));

export const addMinutes = (moment: Date, minutes: number): Date => new Date(moment.getTime() + minutes * MINUTE_MS);

export const getWeekday = (day: string): number => new Date(`${day}T00:00:00Z`).getUTCDay() || 7;
