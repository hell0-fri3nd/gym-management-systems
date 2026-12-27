import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PackageX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { memberData } from '@/data/member';
import { packageData } from '@/data/package';
import { getGymToday } from '@/lib/clock';
import { addDays } from '@/lib/format';
import { requireRole } from '@/lib/session';

import { isMembershipOnSale } from '../../_lib/packages';
import { toReceiver } from '../../_lib/receiver';
import CustomRenewFlow from './_components/custom-renew-flow';

export const metadata: Metadata = { title: 'Renew membership' };

const FIRST_HINT = 'Today, because this member has no membership yet.';
const EXPIRED_HINT = 'Today, because the last membership already ended.';
const CURRENT_HINT = 'The day after the last paid membership ends, so no days are lost.';

const RenewMembershipPage = async ({ params }: PageProps<'/members/[id]/renew'>) => {
  const user = await requireRole('/members/[id]/renew');
  const { id } = await params;
  const member = await memberData.get(id);

  if (!member) notFound();

  const [latest, packages] = await Promise.all([memberData.getLatestMembership(id), packageData.list()]);
  const memberships = packages.filter(isMembershipOnSale);
  const today = getGymToday();
  const isCovered = latest !== null && latest.ends_on >= today;
  const endedHint = latest ? EXPIRED_HINT : FIRST_HINT;

  if (memberships.length === 0) {
    return (
      <>
        <CustomPageHeader title="Renew membership" />
        <CustomEmptyState
          icon={PackageX}
          title="No memberships on sale"
          hint="An Admin adds one in Packages. After that, this member can renew here."
          action={
            <Button asChild variant="secondary">
              <Link href={`/members/${member.id}`}>Back to {member.name}</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <CustomRenewFlow
      key={member.id}
      member={{
        id: member.id,
        name: member.name,
        account_number: member.account_number,
        contact_number: member.contact_number,
        membership: member.membership,
      }}
      packages={memberships}
      lastPackageId={latest?.package_id}
      earliestStart={isCovered ? addDays(latest.ends_on, 1) : today}
      startsHint={isCovered ? CURRENT_HINT : endedHint}
      today={today}
      receiver={toReceiver(user)}
    />
  );
};

export default RenewMembershipPage;
