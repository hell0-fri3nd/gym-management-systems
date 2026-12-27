import type { Metadata } from 'next';
import Link from 'next/link';
import { PackageX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { packageData } from '@/data/package';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';

import { isMembershipOnSale } from '../_lib/packages';
import { toReceiver } from '../_lib/receiver';
import CustomRegisterMember from './_components/custom-register-member';

export const metadata: Metadata = { title: 'Register member' };

const RegisterMemberPage = async () => {
  const user = await requireRole('/members/new');
  const memberships = (await packageData.list()).filter(isMembershipOnSale);

  if (memberships.length === 0) {
    return (
      <>
        <CustomPageHeader title="Register member" />
        <CustomEmptyState
          icon={PackageX}
          title="No memberships on sale"
          hint="An Admin adds one in Packages. After that, members can be registered here."
          action={
            <Button asChild variant="secondary">
              <Link href="/members">Back to members</Link>
            </Button>
          }
        />
      </>
    );
  }

  return <CustomRegisterMember packages={memberships} today={getGymToday()} receiver={toReceiver(user)} />;
};

export default RegisterMemberPage;
