import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatPhone, getInitials } from '@/lib/format';

import { formatFullDate } from '../../../_lib/format-date';
import { getMembershipStatus } from '../../../_lib/membership-status';
import type { RenewalMember } from '../_lib/renewal-member';

type CustomRenewMemberProps = {
  member: RenewalMember;
  today: string;
};

const CustomRenewMember = ({ member, today }: CustomRenewMemberProps) => {
  const { membership } = member;
  const status = getMembershipStatus(membership, today);
  const connector = membership?.status === 'active' ? 'until' : 'on';
  const facts = [member.account_number, membership?.package_name, formatPhone(member.contact_number)];

  return (
    <div className="flex items-center gap-4 rounded-xl bg-muted p-4">
      <div
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-lg font-semibold"
      >
        {getInitials(member.name)}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold wrap-break-word">{member.name}</p>
        <p className="text-sm text-muted-foreground">{facts.filter(Boolean).join(', ')}</p>
        <CustomStatusBadge
          tone={status.tone}
          label={membership ? `${status.label}, ${connector} ${formatFullDate(membership.ends_on)}` : status.label}
          appearance="plain"
          className="shrink justify-start font-medium"
        />
      </div>
    </div>
  );
};

export default CustomRenewMember;
