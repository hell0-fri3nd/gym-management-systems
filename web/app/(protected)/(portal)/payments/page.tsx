import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { checkInData } from '@/data/check-in';
import { coachingData } from '@/data/coaching';
import { packageData } from '@/data/package';
import { paymentData } from '@/data/payment';
import { hasAnyRole } from '@/lib/access';
import { getGymToday } from '@/lib/clock';
import { formatLongDate } from '@/lib/format';
import { requireRole } from '@/lib/session';
import { paymentSearchSchema } from '@/types/payment';

import CustomPaymentRecord from './_components/custom-payment-record';
import CustomPaymentScreen from './_components/custom-payment-screen';

export const metadata: Metadata = { title: 'Payments' };

const PaymentsPage = async ({ searchParams }: PageProps<'/payments'>) => {
  const { roles } = await requireRole('/payments');
  const { q } = paymentSearchSchema.parse(await searchParams);
  const today = getGymToday();
  const [payments, packages, coaches, search] = await Promise.all([
    paymentData.listByDay(today),
    packageData.list(),
    coachingData.listCoaches(),
    checkInData.searchMembers(q),
  ]);
  const packageKinds = Object.fromEntries(packages.map(({ id, kind }) => [id, kind]));

  return (
    <>
      <CustomPageHeader
        title="Payments"
        description={`${formatLongDate(today)}. Today so far.`}
        actions={
          <Suspense fallback={<Skeleton className="h-11 w-full md:w-40" />}>
            <CustomPaymentRecord
              search={search}
              packages={packages.filter(({ is_on_sale: isOnSale }) => isOnSale)}
              coaches={coaches}
            />
          </Suspense>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CustomPaymentScreen
          payments={payments}
          packageKinds={packageKinds}
          isAdmin={hasAnyRole(roles, ['admin'])}
        />
      </Suspense>
    </>
  );
};

export default PaymentsPage;
