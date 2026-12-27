'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomOrderSummary from '@/components/custom/custom-order-summary';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomStepper from '@/components/custom/custom-stepper';
import { addDays, formatPeso, formatPhone, SAMPLE_TODAY } from '@/lib/format';
import { SAMPLE_USERS } from '@/lib/navigation';
import { createStartDateSchema, type MemberRegistration } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

import CustomRegisterDetails from './custom-register-details';
import CustomRegisterDone from './custom-register-done';
import CustomRegisterPackage from './custom-register-package';
import CustomRegisterPayment from './custom-register-payment';

type CustomRegisterFlowProps = {
  packages: Package[];
  onRestart: () => void;
};

const STEPS = ['Member details', 'Package', 'Payment'];
const DONE_STEP = STEPS.length + 1;
const DEFAULT_PACKAGE_ID = 'monthly';

const EMPTY_REGISTRATION: MemberRegistration = {
  full_name: '',
  contact_number: '',
  email: '',
  birth_date: '',
  emergency_contact_name: '',
  emergency_contact_number: '',
  has_consented: false,
};

const startDateSchema = createStartDateSchema(SAMPLE_TODAY, 'Choose today or later.');

const focusOnMount = (node: HTMLDivElement | null) => node?.focus();

const CustomRegisterFlow = ({ packages, onRestart }: CustomRegisterFlowProps) => {
  const [step, setStep] = useState(1);
  const [hasMoved, setHasMoved] = useState(false);
  const [registration, setRegistration] = useState(EMPTY_REGISTRATION);
  const [packageId, setPackageId] = useState(DEFAULT_PACKAGE_ID);
  const [startsOn, setStartsOn] = useState(SAMPLE_TODAY);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');

  const receiver = SAMPLE_USERS.staff;
  const selectedPackage = packages.find((option) => option.id === packageId);
  const startDate = startDateSchema.safeParse(startsOn);
  const endsOn = startDate.success && selectedPackage ? addDays(startsOn, selectedPackage.length - 1) : undefined;
  const isDone = step === DONE_STEP;
  const doneLine = startsOn > SAMPLE_TODAY ? 'Done. The membership is paid.' : 'Done. The membership is active.';
  const stateLine = isDone ? doneLine : `Step ${step} of ${STEPS.length}. ${STEPS[step - 1]}.`;

  const goTo = (nextStep: number) => {
    setHasMoved(true);
    setStep(nextStep);
  };

  const handleRecord = () => {
    toast.success('Payment recorded', {
      description: `${formatPeso(selectedPackage?.price ?? '0.00')} for ${selectedPackage?.name}, ${registration.full_name}.`,
    });
    goTo(DONE_STEP);
  };

  return (
    <>
      <CustomPageHeader title="Register member" description={stateLine} />
      <CustomStepper steps={STEPS} current={step} />
      <div
        key={step}
        ref={hasMoved ? focusOnMount : undefined}
        role="group"
        aria-label={stateLine}
        tabIndex={-1}
        className="outline-none"
      >
        {isDone && selectedPackage && endsOn ? (
          <CustomRegisterDone
            registration={registration}
            selectedPackage={selectedPackage}
            startsOn={startsOn}
            endsOn={endsOn}
            method={method}
            receiverName={receiver.name}
            onRestart={onRestart}
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {step === 1 && (
              <CustomRegisterDetails values={registration} onChange={setRegistration} onContinue={() => goTo(2)} />
            )}
            {step === 2 && (
              <CustomRegisterPackage
                packages={packages}
                packageId={packageId}
                onPackageChange={setPackageId}
                startsOn={startsOn}
                onStartsOnChange={setStartsOn}
                startsError={startDate.error?.issues.at(0)?.message}
                endsOn={endsOn}
                onBack={() => goTo(1)}
                onContinue={() => goTo(3)}
              />
            )}
            {step === 3 && selectedPackage && (
              <CustomRegisterPayment
                selectedPackage={selectedPackage}
                memberName={registration.full_name}
                method={method}
                onMethodChange={setMethod}
                amountReceived={amountReceived}
                onAmountReceivedChange={setAmountReceived}
                receiver={receiver}
                onBack={() => goTo(2)}
                onRecord={handleRecord}
              />
            )}
            <CustomOrderSummary
              memberName={registration.full_name}
              memberDetail={formatPhone(registration.contact_number.replace(/\D/g, ''))}
              packageName={step > 1 ? selectedPackage?.name : undefined}
              startsOn={step > 1 ? startsOn : undefined}
              endsOn={step > 1 ? endsOn : undefined}
              total={step > 1 && selectedPackage ? selectedPackage.price : '0.00'}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default CustomRegisterFlow;
