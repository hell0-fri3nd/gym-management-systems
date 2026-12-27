import type { Metadata } from 'next';

import { gymQrData } from '@/data/gym-qr';
import { visitData } from '@/data/visit';
import { getGymToday } from '@/lib/clock';
import { readVisitCode } from '@/lib/visit-code';
import { attendParamsSchema } from '@/types/visit';

import CustomAttendFlow from '../_components/custom-attend-flow';

export const metadata: Metadata = { title: 'Check in' };

const AttendPage = async ({ searchParams }: PageProps<'/attend'>) => {
  const params = await searchParams;
  const { qr } = attendParamsSchema.parse(params);
  const visitCode = await readVisitCode();
  const visit = visitCode ? await visitData.findCurrent(visitCode) : null;
  const isQrCurrent = !visit && qr !== undefined && (await gymQrData.isCurrent(qr));

  return (
    <CustomAttendFlow
      visit={visit}
      today={getGymToday()}
      qrCode={isQrCurrent ? qr : undefined}
      hasRefusedQr={params.qr !== undefined && !isQrCurrent}
    />
  );
};

export default AttendPage;
