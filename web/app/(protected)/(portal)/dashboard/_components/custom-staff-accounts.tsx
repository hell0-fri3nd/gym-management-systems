import { IdCard } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { toGymDate } from '@/lib/clock';
import { formatRoles } from '@/lib/navigation';
import { describePastDay } from '@/lib/report-copy';
import type { AdminDashboard } from '@/types/dashboard';

import CustomListRow from './custom-list-row';

type CustomStaffAccountsProps = {
  accounts: AdminDashboard['staff_accounts'];
  today: string;
};

const CustomStaffAccounts = ({ accounts, today }: CustomStaffAccountsProps) => {
  if (accounts.length === 0) return <CustomEmptyState icon={IdCard} title="No staff or coach yet" />;

  return (
    <ul className="divide-y border-t">
      {accounts.map((account) => (
        <CustomListRow key={account.id} title={account.name} detail={formatRoles(account.roles)}>
          <span className="text-muted-foreground">
            {account.last_seen_at
              ? `Last seen ${describePastDay(toGymDate(account.last_seen_at), today)}`
              : 'Not signed in yet'}
          </span>
        </CustomListRow>
      ))}
    </ul>
  );
};

export default CustomStaffAccounts;
