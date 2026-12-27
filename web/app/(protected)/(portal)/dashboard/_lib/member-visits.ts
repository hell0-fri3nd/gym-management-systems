import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatLongDate } from '@/lib/format';

export const groupVisitsByDay = (visits: string[]): { label: string; value: string }[] => {
  const days = [...new Set(visits.map(toGymDate))];

  return days.map((day) => ({
    label: formatLongDate(day),
    value: visits
      .filter((visit) => toGymDate(visit) === day)
      .map(formatGymTime)
      .join(', '),
  }));
};
