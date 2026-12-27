'use client';

import { useState } from 'react';

import { formatPhone } from '@/lib/format';
import type { AttendSample } from '@/types/visit';

import CustomAttendForm from './custom-attend-form';
import CustomAttendResult, { type AttendResult } from './custom-attend-result';
import CustomVisitPreview from '@/components/custom/custom-visit-preview';

type CustomAttendFlowProps = {
  sample: AttendSample;
};

type AttendView = 'form' | AttendResult;

const VIEW_OPTIONS = [
  { value: 'form', label: 'Form' },
  { value: 'desk-check-in', label: 'Desk, check in' },
  { value: 'checked-in', label: 'Checked in' },
  { value: 'check-out', label: 'Scanned again' },
  { value: 'desk-check-out', label: 'Desk, check out' },
  { value: 'checked-out', label: 'Checked out' },
] as const satisfies { value: AttendView; label: string }[];

const CustomAttendFlow = ({ sample }: CustomAttendFlowProps) => {
  const [view, setView] = useState<AttendView>('form');
  const [name, setName] = useState(sample.full_name);
  const [hasDeskStop, setHasDeskStop] = useState(false);
  const [hasReset, setHasReset] = useState(false);

  const handleCheckIn = (contactNumber: string, fullName: string) => {
    const isDeskNumber = contactNumber === sample.desk_contact_number;

    setName(fullName);
    setHasDeskStop(isDeskNumber);
    setView(isDeskNumber ? 'desk-check-in' : 'checked-in');
  };

  const handleReset = () => {
    setHasReset(true);
    setView('form');
  };

  return (
    <div className="flex flex-1 flex-col justify-between gap-12">
      {view === 'form' ? (
        <CustomAttendForm date={sample.date} shouldFocus={hasReset} onCheckIn={handleCheckIn} />
      ) : (
        <CustomAttendResult
          key={view}
          result={view}
          name={name}
          sample={sample}
          onCheckOut={() => setView(hasDeskStop ? 'desk-check-out' : 'checked-out')}
          onReset={handleReset}
        />
      )}
      <CustomVisitPreview<AttendView>
        note="Sample page. Nothing you type is sent or saved."
        hint={`Enter ${formatPhone(sample.desk_contact_number)} to see the desk screens, any other 11 digits to check in, or fewer digits to see the error.`}
        options={VIEW_OPTIONS}
        current={view}
        onSelect={setView}
      />
    </div>
  );
};

export default CustomAttendFlow;
