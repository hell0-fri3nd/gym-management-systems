const GYM_TIME_ZONE = 'Asia/Manila';

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: GYM_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: GYM_TIME_ZONE,
  hour: 'numeric',
  minute: '2-digit',
});

export const toGymDate = (dateTime: string | Date): string => dateFormat.format(new Date(dateTime));

export const getGymToday = (): string => toGymDate(new Date());

export const formatGymTime = (dateTime: string | Date): string =>
  timeFormat.format(new Date(dateTime)).replace(/\u202F/g, ' ');
