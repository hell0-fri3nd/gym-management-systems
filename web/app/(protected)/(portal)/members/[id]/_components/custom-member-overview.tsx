import CustomStatRow from '@/components/custom/custom-stat-row';
import { coachingData } from '@/data/coaching';
import { memberData } from '@/data/member';
import { packageData } from '@/data/package';
import { hasAnyRole } from '@/lib/access';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { addDays, formatDate } from '@/lib/format';
import type { CurrentUser } from '@/types/auth';
import type { Member, MemberPack } from '@/types/member';

import { formatNearDate } from '../../_lib/format-date';
import { isCoachingOnSale } from '../../_lib/packages';
import { toReceiver } from '../../_lib/receiver';
import CustomCoachingPacks from './custom-coaching-packs';
import CustomMembershipHistory from './custom-membership-history';

type CustomMemberOverviewProps = {
  member: Member;
  user: CurrentUser;
  today: string;
};

const compareVisits = (current: number, previous: number, today: string) => {
  const lastMonth = formatDate(addDays(`${today.slice(0, 7)}-01`, -1), { month: 'long' });

  if (current === previous) return `Same as ${lastMonth}`;

  return `${Math.abs(current - previous)} ${current > previous ? 'more' : 'fewer'} than ${lastMonth}`;
};

const describeCoaching = (packs: MemberPack[]) => {
  const openPacks = packs.filter((pack) => !pack.is_cancelled && pack.sessions_left > 0);
  const [pack] = openPacks;

  if (!pack) return { value: 'None', hint: packs.length > 0 ? 'No sessions left' : 'No sessions bought' };

  const left = openPacks.reduce((sum, openPack) => sum + openPack.sessions_left, 0);
  const total = openPacks.reduce((sum, openPack) => sum + openPack.session_count, 0);
  const isOnePack = openPacks.length === 1;
  const source = isOnePack ? pack.coach_name && `with ${pack.coach_name}` : `in ${openPacks.length} packs`;

  return { value: `${left} left`, hint: source ? `Of ${total}, ${source}` : `Of ${total}` };
};

const CustomMemberOverview = async ({ member, user, today }: CustomMemberOverviewProps) => {
  const [overview, packages, coaches] = await Promise.all([
    memberData.getOverview(member.id, today),
    packageData.list(),
    coachingData.listCoaches(),
  ]);
  const {
    visits_this_month: visitsThisMonth,
    visits_last_month: visitsLastMonth,
    last_visit_at: lastVisitAt,
    memberships,
    packs,
  } = overview;
  const lastVisitDate = lastVisitAt && toGymDate(lastVisitAt);

  return (
    <>
      <CustomStatRow
        stats={[
          {
            label: 'Visits this month',
            value: String(visitsThisMonth),
            hint: compareVisits(visitsThisMonth, visitsLastMonth, today),
          },
          {
            label: 'Last visit',
            value: lastVisitDate ? formatNearDate(lastVisitDate, today) : 'None yet',
            hint:
              lastVisitAt && lastVisitDate
                ? `${formatDate(lastVisitDate, { weekday: 'long' })}, ${formatGymTime(lastVisitAt)}`
                : undefined,
          },
          { label: 'Coaching', ...describeCoaching(packs) },
        ]}
      />
      <CustomMembershipHistory memberships={memberships} today={today} />
      <CustomCoachingPacks
        packs={packs}
        member={{ id: member.id, name: member.name, account_number: member.account_number }}
        packages={packages.filter(isCoachingOnSale).map(({ id, name, length, price }) => ({ id, name, length, price }))}
        coaches={coaches}
        receiver={toReceiver(user)}
        isAdmin={hasAnyRole(user.roles, ['admin'])}
      />
    </>
  );
};

export default CustomMemberOverview;
