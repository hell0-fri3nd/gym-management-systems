'use client';

import { useState } from 'react';

import type { ScanResult } from '@/types/visit';

import CustomScanResult from './custom-scan-result';
import CustomScanViewfinder from './custom-scan-viewfinder';
import CustomVisitPreview from '@/components/custom/custom-visit-preview';

type CustomScanFlowProps = {
  results: ScanResult[];
};

type ScanView = 'scanner' | ScanResult['outcome'];

const VIEW_OPTIONS = [
  { value: 'scanner', label: 'Scanner' },
  { value: 'checked_in', label: 'Checked in' },
  { value: 'checked_out', label: 'Checked out' },
  { value: 'membership_ended', label: 'Membership ended' },
] as const satisfies { value: ScanView; label: string }[];

const CustomScanFlow = ({ results }: CustomScanFlowProps) => {
  const [view, setView] = useState<ScanView>('scanner');
  const result = results.find(({ outcome }) => outcome === view);

  return (
    <div className="flex w-full max-w-lg flex-col gap-8">
      {result ? <CustomScanResult key={view} result={result} /> : <CustomScanViewfinder />}
      <CustomVisitPreview<ScanView>
        note="Sample screen. The camera is not connected yet, so nothing is scanned."
        options={VIEW_OPTIONS}
        current={view}
        onSelect={setView}
      />
    </div>
  );
};

export default CustomScanFlow;
