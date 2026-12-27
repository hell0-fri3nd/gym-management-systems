import type { Metadata } from 'next';

import { visitData } from '@/data/visit';
import { getGymToday } from '@/lib/clock';
import { readVisitCode } from '@/lib/visit-code';
import { attendParamsSchema } from '@/types/visit';

import CustomAttendFlow from '../_components/custom-attend-flow';

export const metadata: Metadata = { title: 'Check in' };

const AttendPage = async ({ searchParams }: PageProps<'/attend'>) => {
  const { qr } = attendParamsSchema.parse(await searchParams);
  const visitCode = await readVisitCode();
  const visit = visitCode ? await visitData.findCurrent(visitCode) : null;

  return <CustomAttendFlow visit={visit} today={getGymToday()} qrCode={qr} />;
};

export default AttendPage;
