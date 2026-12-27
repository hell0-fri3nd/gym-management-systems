import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { paymentData } from '@/data/payment';
import { formatLongDate, SAMPLE_TODAY } from '@/lib/format';
import { requireRole } from '@/lib/session';

import { summarizePayments } from '../_lib/payment-summary';
import CustomShiftScreen from './_components/custom-shift-screen';

export const metadata: Metadata = { title: 'End of shift' };

const EndShiftPage = async () => {
  await requireRole('/payments/end-shift');

  const [shift, payments] = await Promise.all([paymentData.getOpenShift(), paymentData.listToday()]);

  return (
    <>
      <CustomPageHeader title="Payments" description={`${formatLongDate(SAMPLE_TODAY)}. Today so far.`} />
      <CustomShiftScreen shift={shift} summary={summarizePayments(payments)} />
    </>
  );
};

export default EndShiftPage;
