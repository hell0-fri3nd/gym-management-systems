import type { ReactNode } from 'react';

import CustomPanel from '@/components/custom/custom-panel';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatPhone } from '@/lib/format';
import type { Member } from '@/types/member';

import CustomPhotoTile from '../../_components/custom-photo-tile';
import { formatFullDate, formatNearDate } from '../../_lib/format-date';
import { getMembershipStatus } from '../../_lib/membership-status';

type CustomMemberPanelProps = {
  member: Member;
  today: string;
};

const CustomMemberPanel = ({ member, today }: CustomMemberPanelProps) => {
  const { membership } = member;
  const status = getMembershipStatus(membership, today);
  const endDate = membership && formatNearDate(membership.ends_on, today);
  const statusLabel = endDate
    ? `${status.label}, ${status.tone === 'active' ? 'until ' : ''}${endDate}`
    : status.label;

  const facts: { label: string; value: ReactNode }[] = [
    { label: 'Membership', value: membership?.package_name ?? 'None' },
    {
      label: 'Status',
      value: (
        <CustomStatusBadge
          tone={status.tone}
          label={statusLabel}
          appearance="plain"
          className="justify-start font-medium"
        />
      ),
    },
    { label: 'Contact number', value: formatPhone(member.contact_number) },
    { label: 'Email', value: member.email ?? 'None' },
    { label: 'Birth date', value: formatFullDate(member.birth_date) },
    { label: 'Emergency contact name', value: member.emergency_contact_name },
    { label: 'Emergency contact number', value: formatPhone(member.emergency_contact_number) },
  ];

  return (
    <CustomPanel className="gap-6 lg:flex-row lg:items-center lg:gap-10">
      <CustomPhotoTile name={member.name} size="lg" />
      <dl className="grid min-w-0 flex-1 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="flex min-w-0 flex-col gap-1 text-sm">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="font-medium wrap-break-word">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </CustomPanel>
  );
};

export default CustomMemberPanel;
