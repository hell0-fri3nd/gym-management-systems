import type { ComponentProps } from 'react';
import { Dumbbell } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import { toGymDate } from '@/lib/clock';
import type { Coach } from '@/types/coaching';
import type { MemberPack } from '@/types/member';

import CustomRecordTable from '../../_components/custom-record-table';
import { formatDateWithYear } from '../../_lib/format-date';
import type { Receiver } from '../../_lib/receiver';
import type { PackBuyer, PackOption } from '../_lib/pack-sale';
import CustomChangeCoach from './custom-change-coach';
import CustomSellPack from './custom-sell-pack';

type CustomCoachingPacksProps = {
  packs: MemberPack[];
  member: PackBuyer;
  packages: PackOption[];
  coaches: Coach[];
  receiver: Receiver;
  isAdmin: boolean;
};

const DETAIL_COLUMNS = [
  { key: 'coach', label: 'Coach' },
  { key: 'bought', label: 'Bought' },
  { key: 'sessions', label: 'Sessions' },
];

const COLUMNS = [{ key: 'package', label: 'Package' }, ...DETAIL_COLUMNS];

const ADMIN_COLUMNS = [
  { key: 'package', label: 'Package', slot: 'title' },
  ...DETAIL_COLUMNS,
  { key: 'action', label: 'Action', slot: 'action' },
] satisfies ComponentProps<typeof CustomRecordTable>['columns'];

const CustomCoachingPacks = ({ packs, member, packages, coaches, receiver, isAdmin }: CustomCoachingPacksProps) => {
  const renderAction = (pack: MemberPack) => {
    if (!isAdmin || pack.is_cancelled) return null;

    return (
      <CustomChangeCoach
        pack={{
          id: pack.id,
          package_name: pack.package_name,
          coach_user_id: pack.coach_user_id,
          coach_name: pack.coach_name,
        }}
        coaches={coaches}
      />
    );
  };

  return (
    <CustomSection
      title="Coaching packs"
      action={<CustomSellPack member={member} packages={packages} coaches={coaches} receiver={receiver} />}
    >
      {packs.length > 0 ? (
        <CustomRecordTable
          label="Coaching packs"
          columns={isAdmin ? ADMIN_COLUMNS : COLUMNS}
          rows={packs.map((pack) => ({
            id: pack.id,
            cells: {
              package: <span className="font-medium lg:font-normal">{pack.package_name}</span>,
              coach: pack.coach_name ?? '—',
              bought: formatDateWithYear(toGymDate(pack.created_at)),
              sessions: (
                <span className="text-muted-foreground">
                  {pack.is_cancelled ? 'Cancelled' : `${pack.sessions_left} of ${pack.session_count} left`}
                </span>
              ),
              action: renderAction(pack),
            },
          }))}
        />
      ) : (
        <CustomEmptyState
          icon={Dumbbell}
          title="No coaching packs yet"
          hint="Sell the first one here, with its coach and payment."
        />
      )}
    </CustomSection>
  );
};

export default CustomCoachingPacks;
