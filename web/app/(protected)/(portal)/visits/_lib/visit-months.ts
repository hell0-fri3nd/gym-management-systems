import { toGymDate } from '@/lib/clock';
import type { Visit } from '@/types/visit';

export type VisitMonth = {
  month: string;
  visits: Visit[];
  is_complete: boolean;
};

type PagePosition = {
  isFirstPage: boolean;
  isLastPage: boolean;
};

const getMonth = ({ checked_in_at, requested_at }: Visit) =>
  `${toGymDate(checked_in_at ?? requested_at).slice(0, 7)}-01`;

export const groupByMonth = (visits: Visit[], { isFirstPage, isLastPage }: PagePosition): VisitMonth[] => {
  const months = [...new Set(visits.map(getMonth))];

  return months.map((month, index) => ({
    month,
    visits: visits.filter((visit) => getMonth(visit) === month),
    is_complete: (index > 0 || isFirstPage) && (index < months.length - 1 || isLastPage),
  }));
};
