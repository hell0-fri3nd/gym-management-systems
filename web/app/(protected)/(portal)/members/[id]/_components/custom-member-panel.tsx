import type { ReactNode } from 'react';

import CustomPanel from '@/components/custom/custom-panel';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatDate, formatPhone, formatShortDate } from '@/lib/format';
import { getMembershipLabel, type Member } from '@/types/member';

import CustomPhotoTile from '../../_components/custom-photo-tile';

type CustomMemberPanelProps = {
  member: Member;
};

const CustomMemberPanel = ({ member }: CustomMemberPanelProps) => {
  const endDate = formatShortDate(member.ends_on);
  const statusLabel = `${getMembershipLabel(member.days_left)}, ${member.status === 'active' ? 'until ' : ''}${endDate}`;

  const facts: { label: string; value: ReactNode }[] = [
    { label: 'Membership', value: member.package_name },
    {
      label: 'Status',
      value: (
        <CustomStatusBadge
          tone={member.status}
          label={statusLabel}
          appearance="plain"
          className="justify-start font-medium"
        />
      ),
    },
    { label: 'Contact number', value: formatPhone(member.contact_number) },
    { label: 'Email', value: member.email },
    { label: 'Birth date', value: formatDate(member.birth_date, { month: 'long', day: 'numeric', year: 'numeric' }) },
    { label: 'Emergency contact name', value: member.emergency_contact_name },
    { label: 'Emergency contact number', value: formatPhone(member.emergency_contact_number) },
  ];

  return (
    <CustomPanel className="gap-6 lg:flex-row lg:items-center lg:gap-10">
      <CustomPhotoTile name={member.full_name} size="lg" />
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
