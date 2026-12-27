'use client';

import CustomOrderSummary from '@/components/custom/custom-order-summary';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomStepper from '@/components/custom/custom-stepper';
import { formatPhone } from '@/lib/format';
import type { Package } from '@/types/package';

import type { Receiver } from '../../_lib/receiver';
import { useRegister } from '../_lib/use-register';
import CustomRegisterDetails from './custom-register-details';
import CustomRegisterDone from './custom-register-done';
import CustomRegisterPackage from './custom-register-package';
import CustomRegisterPayment from './custom-register-payment';

type CustomRegisterFlowProps = {
  packages: Package[];
  today: string;
  receiver: Receiver;
  onRestart: () => void;
};

const STEPS = ['Member details', 'Package', 'Payment'];
const DONE_STEP = STEPS.length + 1;

const focusAfterMove = (node: HTMLDivElement | null) => {
  if (node && node.dataset.step !== '1') node.focus();
};

const CustomRegisterFlow = ({ packages, today, receiver, onRestart }: CustomRegisterFlowProps) => {
  const flow = useRegister(packages, today);
  const { registration, selectedPackage, registered } = flow;
  const step = registered ? DONE_STEP : flow.step;
  const doneLine =
    registered && registered.startsOn > today ? 'Done. The membership is paid.' : 'Done. The membership is active.';
  const stateLine = registered ? doneLine : `Step ${step} of ${STEPS.length}. ${STEPS[step - 1]}.`;
  const hasPackage = step > 1;

  return (
    <>
      <CustomPageHeader title="Register member" description={stateLine} />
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
        {registered ? (
          <CustomRegisterDone registered={registered} today={today} receiverName={receiver.name} onRestart={onRestart} />
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {step === 1 && (
              <CustomRegisterDetails
                values={registration}
                today={today}
                onChange={flow.setRegistration}
                onContinue={() => flow.goTo(2)}
              />
            )}
            {step === 2 && (
              <CustomRegisterPackage
                packages={packages}
                packageId={selectedPackage?.id ?? ''}
                onPackageChange={flow.setPackageId}
                startsOn={flow.startsOn}
                onStartsOnChange={flow.setStartsOn}
                earliestStart={today}
                startsError={flow.startsError}
                endsOn={flow.endsOn}
                onBack={() => flow.goTo(1)}
                onContinue={() => flow.goTo(3)}
              />
            )}
            {step === 3 && selectedPackage && (
              <CustomRegisterPayment
                selectedPackage={selectedPackage}
                memberName={registration.name}
                method={flow.method}
                onMethodChange={flow.setMethod}
                amountReceived={flow.amountReceived}
                onAmountReceivedChange={flow.setAmountReceived}
                receiver={receiver}
                error={flow.error}
                isSaving={flow.isSaving}
                onBack={() => flow.goTo(2)}
                onRecord={flow.record}
              />
            )}
            <CustomOrderSummary
              memberName={registration.name}
              memberDetail={formatPhone(registration.contact_number.replace(/\D/g, ''))}
              packageName={hasPackage ? selectedPackage?.name : undefined}
              startsOn={hasPackage ? flow.startsOn : undefined}
              endsOn={hasPackage ? flow.endsOn : undefined}
              total={hasPackage && selectedPackage ? selectedPackage.price : '0.00'}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default CustomRegisterFlow;
