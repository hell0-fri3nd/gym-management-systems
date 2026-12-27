import type { Metadata } from 'next';

import { visitData } from '@/data/visit';

import CustomAttendFlow from '../_components/custom-attend-flow';

export const metadata: Metadata = { title: 'Check in' };

const AttendPage = async () => {
  const sample = await visitData.getAttendSample();

  return <CustomAttendFlow sample={sample} />;
};

export default AttendPage;
