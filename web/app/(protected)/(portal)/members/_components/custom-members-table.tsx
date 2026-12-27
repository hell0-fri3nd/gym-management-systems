import type { ComponentProps } from 'react';
import Link from 'next/link';

import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { formatShortDate } from '@/lib/format';
import { getMembershipLabel, type Member } from '@/types/member';

import { formatVisitDay } from '../_lib/format-visit';
import CustomRecordTable from './custom-record-table';

type CustomMembersTableProps = {
  members: Member[];
};

const COLUMNS = [
  { key: 'member', label: 'Member', slot: 'title' },
  { key: 'package', label: 'Package' },
  { key: 'status', label: 'Status' },
  { key: 'ends', label: 'Ends' },
  { key: 'last_visit', label: 'Last visit' },
  { key: 'action', label: 'Action', slot: 'action' },
] satisfies ComponentProps<typeof CustomRecordTable>['columns'];

const CustomMembersTable = ({ members }: CustomMembersTableProps) => (
  <CustomRecordTable
    label="Members"
    columns={COLUMNS}
    isFramed
    rows={members.map((member) => ({
      id: member.id,
      cells: {
        member: (
          <div className="flex items-center gap-3 text-left">
            <CustomInitials name={member.full_name} />
            <div className="flex min-w-0 flex-col">
              <Link href={`/members/${member.id}`} className="relative after:absolute after:inset-x-0 after:-inset-y-2.5 inline-flex min-h-6 items-center font-medium underline-offset-4 hover:underline">
                {member.full_name}
              </Link>
              <span className="font-normal text-muted-foreground">{member.account_number}</span>
            </div>
          </div>
        ),
        package: member.package_name,
        status: <CustomStatusBadge tone={member.status} label={getMembershipLabel(member.days_left)} />,
        ends: <span className="tabular-nums">{formatShortDate(member.ends_on)}</span>,
        last_visit: <span className="text-muted-foreground">{formatVisitDay(member.last_visit_on)}</span>,
        action:
          member.status === 'active' ? (
            <Button asChild variant="ghost" size="sm" className="max-lg:bg-secondary">
              <Link href={`/members/${member.id}`} aria-label={`View ${member.full_name}`}>
                View
              </Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm" className="max-lg:bg-secondary">
              <Link href={`/members/${member.id}/renew`} aria-label={`Renew ${member.full_name}`}>
                Renew
              </Link>
            </Button>
          ),
      },
    }))}
  />
);

export default CustomMembersTable;
