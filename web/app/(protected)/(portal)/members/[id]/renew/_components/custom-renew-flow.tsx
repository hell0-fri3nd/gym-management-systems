'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import CustomOrderSummary from '@/components/custom/custom-order-summary';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomStepper from '@/components/custom/custom-stepper';
import { addDays, formatShortDate, SAMPLE_TODAY } from '@/lib/format';
import { SAMPLE_USERS } from '@/lib/navigation';
import { createStartDateSchema, type Member } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

import CustomRenewDone from './custom-renew-done';
import CustomRenewPackage from './custom-renew-package';
import CustomRenewPayment from './custom-renew-payment';

type CustomRenewFlowProps = {
  member: Member;
  packages: Package[];
};

const STEPS = ['Package', 'Payment'];
const DONE_STEP = STEPS.length + 1;

const focusOnMount = (node: HTMLDivElement | null) => node?.focus();

const CustomRenewFlow = ({ member, packages }: CustomRenewFlowProps) => {
  const isExpired = member.status === 'expired';
  const earliestStart = isExpired ? SAMPLE_TODAY : addDays(member.ends_on, 1);

  const [step, setStep] = useState(1);
  const [hasMoved, setHasMoved] = useState(false);
  const [packageId, setPackageId] = useState(member.package_id);
  const [startsOn, setStartsOn] = useState(earliestStart);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');

  const receiver = SAMPLE_USERS.staff;
  const selectedPackage = packages.find((option) => option.id === packageId) ?? packages.at(0);
  const startDate = createStartDateSchema(
    earliestStart,
    `Choose ${formatShortDate(earliestStart)} or later.`,
  ).safeParse(startsOn);
  const endsOn = startDate.success && selectedPackage ? addDays(startsOn, selectedPackage.length - 1) : undefined;
  const isDone = step === DONE_STEP;
  const isActiveAgain = isExpired && startsOn === SAMPLE_TODAY;
  const doneLine = isActiveAgain ? 'Done. The membership is active again.' : 'Done. The membership is renewed.';
  const stateLine = isDone ? doneLine : `Step ${step} of ${STEPS.length}. ${STEPS[step - 1]}.`;

  const goTo = (nextStep: number) => {
    setHasMoved(true);
    setStep(nextStep);
  };

  const handleRecord = () => {
    if (!selectedPackage || !endsOn) return;

    toast.success('Membership renewed', {
      description: `${member.full_name}, ${selectedPackage.name} until ${formatShortDate(endsOn)}.`,
    });
    goTo(DONE_STEP);
  };

  return (
    <>
      <CustomPageHeader title="Renew membership" description={stateLine} />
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
          <CustomRenewDone
            member={member}
            selectedPackage={selectedPackage}
            endsOn={endsOn}
            method={method}
            receiverName={receiver.name}
            isActiveAgain={isActiveAgain}
          />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {step === 1 && (
              <CustomRenewPackage
                member={member}
                packages={packages}
                packageId={selectedPackage?.id ?? ''}
                onPackageChange={setPackageId}
                startsOn={startsOn}
                onStartsOnChange={setStartsOn}
                earliestStart={earliestStart}
                startsError={startDate.error?.issues.at(0)?.message}
                endsOn={endsOn}
                onContinue={() => goTo(2)}
              />
            )}
            {step === 2 && selectedPackage && (
              <CustomRenewPayment
                selectedPackage={selectedPackage}
                memberName={member.full_name}
                method={method}
                onMethodChange={setMethod}
                amountReceived={amountReceived}
                onAmountReceivedChange={setAmountReceived}
                receiver={receiver}
                onBack={() => goTo(1)}
                onRecord={handleRecord}
              />
            )}
            <CustomOrderSummary
              memberName={member.full_name}
              memberDetail={member.account_number}
              packageName={selectedPackage?.name}
              startsOn={startsOn}
              endsOn={endsOn}
              total={selectedPackage?.price ?? '0.00'}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default CustomRenewFlow;
