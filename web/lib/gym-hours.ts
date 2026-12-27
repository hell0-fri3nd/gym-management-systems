export const formatHour = (hour: number): string => `${hour % 12 || 12} ${hour % 24 < 12 ? 'AM' : 'PM'}`;

export const formatClock = (time: string): string => {
  const [hour = '0', minute = '00'] = time.split(':');
  const label = formatHour(Number(hour));

  return minute === '00' ? label : label.replace(' ', `:${minute} `);
};

export const getIsoWeekday = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
