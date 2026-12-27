import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { checkInData } from '@/data/check-in';
import { requireRole } from '@/lib/session';

import CustomCheckInScreen from './_components/custom-check-in-screen';

export const metadata: Metadata = { title: 'Check-in' };

const CheckInPage = async () => {
  await requireRole('/check-in');

  const overview = await checkInData.getOverview();

  return (
    <>
      <CustomPageHeader
        title="Check-in"
        description="Members and guests check in on the QR screen. Guests and anything unpaid wait for you here. No phone? Search their name or check in a walk-in."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CustomCheckInScreen overview={overview} />
      </Suspense>
    </>
  );
};

export default CheckInPage;
