import type { StatusTone } from '@/components/custom/custom-status-badge';
import { MEMBERSHIP_STATUSES } from '@/lib/coaching-clients';
import { toQueryString } from '@/lib/query';
import type { CoachClient } from '@/types/coaching';

type OpenedClient = {
  client: string;
  list: number;
  page?: number;
};

const RUNNING_LOW = 2;

const hideFirstPage = (page: number) => (page > 1 ? page : null);

export const getClientsHref = (page: number): string => `/clients${toQueryString({ page: hideFirstPage(page) })}`;

export const getClientHref = ({ client, list, page = 1 }: OpenedClient): string =>
  `/clients${toQueryString({ client, list: hideFirstPage(list), page: hideFirstPage(page) })}`;

export const describeMembership = (status: CoachClient['membership_status']): { label: string; tone: StatusTone } => {
  if (!status) return { label: 'No membership', tone: 'neutral' };

  const { label, tone } = MEMBERSHIP_STATUSES[status];

  return { label: `Membership ${label.toLowerCase()}`, tone };
};

export const isRunningLow = ({ sessions_left: sessionsLeft }: CoachClient): boolean => sessionsLeft <= RUNNING_LOW;
