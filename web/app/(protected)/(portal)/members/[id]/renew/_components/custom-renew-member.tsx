import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { formatDate, formatPhone, getInitials } from '@/lib/format';
import { getMembershipLabel, type Member } from '@/types/member';

type CustomRenewMemberProps = {
  member: Member;
};

const CustomRenewMember = ({ member }: CustomRenewMemberProps) => {
  const endDate = formatDate(member.ends_on, { month: 'long', day: 'numeric' });
  const connector = member.status === 'active' ? 'until' : 'on';

  return (
    <div className="flex items-center gap-4 rounded-xl bg-muted p-4">
      <div
        aria-hidden="true"
        className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-lg font-semibold"
      >
        {getInitials(member.full_name)}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold wrap-break-word">{member.full_name}</p>
        <p className="text-sm text-muted-foreground">
          {member.account_number}, {member.package_name}, {formatPhone(member.contact_number)}
        </p>
        <CustomStatusBadge
          tone={member.status}
          label={`${getMembershipLabel(member.days_left)}, ${connector} ${endDate}`}
          appearance="plain"
          className="shrink justify-start font-medium"
        />
      </div>
    </div>
  );
};

export default CustomRenewMember;
