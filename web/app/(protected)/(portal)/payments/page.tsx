import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardCheck } from 'lucide-react';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { paymentData } from '@/data/payment';
import { formatLongDate, SAMPLE_TODAY } from '@/lib/format';
import { requireRole } from '@/lib/session';

import CustomPaymentScreen from './_components/custom-payment-screen';

export const metadata: Metadata = { title: 'Payments' };

const PaymentsPage = async () => {
  await requireRole('/payments');

  const payments = await paymentData.listToday();

  return (
    <>
      <CustomPageHeader
        title="Payments"
        description={`${formatLongDate(SAMPLE_TODAY)}. Today so far.`}
        actions={
          <Button asChild>
            <Link href="/payments/end-shift">
              <ClipboardCheck aria-hidden="true" />
              End shift
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <CustomPaymentScreen payments={payments} />
      </Suspense>
    </>
  );
};

export default PaymentsPage;
