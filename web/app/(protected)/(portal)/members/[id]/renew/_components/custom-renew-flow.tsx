'use client';

import CustomOrderSummary from '@/components/custom/custom-order-summary';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomStepper from '@/components/custom/custom-stepper';
import type { Package } from '@/types/package';

import type { Receiver } from '../../../_lib/receiver';
import type { RenewalMember } from '../_lib/renewal-member';
import { useRenewal } from '../_lib/use-renewal';
import CustomRenewDone from './custom-renew-done';
import CustomRenewPackage from './custom-renew-package';
import CustomRenewPayment from './custom-renew-payment';

type CustomRenewFlowProps = {
  member: RenewalMember;
  packages: Package[];
  lastPackageId?: string;
  earliestStart: string;
  startsHint: string;
  today: string;
  receiver: Receiver;
};

const STEPS = ['Package', 'Payment'];
const DONE_STEP = STEPS.length + 1;

const focusAfterMove = (node: HTMLDivElement | null) => {
  if (node && node.dataset.step !== '1') node.focus();
};

const CustomRenewFlow = ({ startsHint, receiver, ...options }: CustomRenewFlowProps) => {
  const { member, packages, lastPackageId, earliestStart, today } = options;
  const flow = useRenewal(options);
  const { selectedPackage, renewed } = flow;
  const step = renewed ? DONE_STEP : flow.step;
  const doneLine = `Done. The membership is ${renewed?.isActiveAgain ? 'active again' : 'renewed'}.`;
  const stateLine = renewed ? doneLine : `Step ${step} of ${STEPS.length}. ${STEPS[step - 1]}.`;

  return (
    <>
      <CustomPageHeader title="Renew membership" description={stateLine} />
      <CustomStepper steps={STEPS} current={step} />
      <div
        key={step}
        ref={focusAfterMove}
        data-step={step}
        role="group"
        aria-label={stateLine}
        tabIndex={-1}
        className="outline-none"
      >
        {renewed ? (
          <CustomRenewDone member={member} renewed={renewed} receiverName={receiver.name} />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {step === 1 && (
              <CustomRenewPackage
                member={member}
                today={today}
                packages={packages}
                packageId={selectedPackage?.id ?? ''}
                onPackageChange={flow.setPackageId}
                lastPackageId={lastPackageId}
                startsOn={flow.startsOn}
                onStartsOnChange={flow.setStartsOn}
                earliestStart={earliestStart}
                startsHint={startsHint}
                startsError={flow.startsError}
                endsOn={flow.endsOn}
                onContinue={() => flow.goTo(2)}
              />
            )}
            {step === 2 && selectedPackage && (
              <CustomRenewPayment
                selectedPackage={selectedPackage}
                memberName={member.name}
                method={flow.method}
                onMethodChange={flow.setMethod}
                amountReceived={flow.amountReceived}
                onAmountReceivedChange={flow.setAmountReceived}
                receiver={receiver}
                error={flow.error}
                isSaving={flow.isSaving}
                onBack={() => flow.goTo(1)}
                onRecord={flow.record}
              />
            )}
            <CustomOrderSummary
              memberName={member.name}
              memberDetail={member.account_number}
              packageName={selectedPackage?.name}
              startsOn={flow.startsOn}
              endsOn={flow.endsOn}
              total={selectedPackage?.price ?? '0.00'}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default CustomRenewFlow;
