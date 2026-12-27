import type { ComponentProps } from 'react';
import Link from 'next/link';

import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import type { MemberListItem } from '@/types/member';

import { formatNearDate } from '../_lib/format-date';
import { getMembershipStatus } from '../_lib/membership-status';
import CustomRecordTable from './custom-record-table';

type CustomMembersTableProps = {
  members: MemberListItem[];
  today: string;
};

const COLUMNS = [
  { key: 'member', label: 'Member', slot: 'title' },
  { key: 'package', label: 'Package' },
  { key: 'status', label: 'Status' },
  { key: 'ends', label: 'Ends' },
  { key: 'action', label: 'Action', slot: 'action' },
] satisfies ComponentProps<typeof CustomRecordTable>['columns'];

const CustomMembersTable = ({ members, today }: CustomMembersTableProps) => (
  <CustomRecordTable
    label="Members"
    columns={COLUMNS}
    isFramed
    rows={members.map((member) => ({
      id: member.id,
      cells: {
        member: (
          <div className="flex items-center gap-3 text-left">
            <CustomInitials name={member.name} />
            <div className="flex min-w-0 flex-col">
              <Link href={`/members/${member.id}`} className="relative after:absolute after:inset-x-0 after:-inset-y-2.5 inline-flex min-h-6 items-center font-medium underline-offset-4 hover:underline">
                {member.name}
              </Link>
              <span className="font-normal text-muted-foreground">{member.account_number}</span>
            </div>
          </div>
        ),
        package: member.membership?.package_name ?? <span className="text-muted-foreground">None</span>,
        status: <CustomStatusBadge {...getMembershipStatus(member.membership, today)} />,
        ends: <span className="tabular-nums">{member.membership ? formatNearDate(member.membership.ends_on, today) : '—'}</span>,
        action:
          member.membership?.status === 'active' ? (
            <Button asChild variant="ghost" size="sm" className="max-lg:bg-secondary">
              <Link href={`/members/${member.id}`} aria-label={`View ${member.name}`}>
                View
              </Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm" className="max-lg:bg-secondary">
              <Link href={`/members/${member.id}/renew`} aria-label={`Renew ${member.name}`}>
                Renew
              </Link>
            </Button>
          ),
      },
    }))}
  />
);

export default CustomMembersTable;
