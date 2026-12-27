import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { checkInData } from '@/data/check-in';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';
import { checkInSearchSchema } from '@/types/check-in';

import CustomCheckInScreen from './_components/custom-check-in-screen';

export const metadata: Metadata = { title: 'Check-in' };

const CheckInPage = async ({ searchParams }: PageProps<'/check-in'>) => {
  await requireRole('/check-in');

  const { q } = checkInSearchSchema.parse(await searchParams);
  const today = getGymToday();
  const [desk, search] = await Promise.all([checkInData.getDesk(today), checkInData.searchMembers(q)]);

  return (
    <>
      <CustomPageHeader
        title="Check-in"
        description="Members and guests check in on the QR screen. Guests and anything unpaid wait for you here. No phone? Search their name or check in a walk-in."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CustomCheckInScreen desk={desk} search={search} today={today} />
      </Suspense>
    </>
  );
};

export default CheckInPage;
