import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { visitData } from '@/data/visit';
import { formatLongDate, SAMPLE_TODAY } from '@/lib/format';

import CustomScanFlow from './_components/custom-scan-flow';

export const metadata: Metadata = { title: 'Check in' };

const ScanPage = async () => {
  const results = await visitData.listScanResults();

  return (
    <>
      <CustomPageHeader title="Check in" description={`${formatLongDate(SAMPLE_TODAY)}.`} />
      <CustomScanFlow results={results} />
    </>
  );
};

export default ScanPage;
