import { formatGymMoment } from '@/lib/gym-moment';
import type { Account, StaffAccount } from '@/types/account';

type RowContext = {
  today: string;
  userId: string;
};

export const toStaffAccount = (
  { last_seen_at, ...account }: Account,
  { today, userId }: RowContext,
): StaffAccount => ({
  ...account,
  last_seen_label: last_seen_at ? formatGymMoment(last_seen_at, today) : 'Not yet',
  is_self: account.id === userId,
});
