'use client';

import type { ReactNode } from 'react';

import CustomStepper from '@/components/custom/custom-stepper';
import type { MessengerConnection } from '@/types/messenger';

import { useMessengerSetup } from '../_lib/use-messenger-setup';

import CustomMessengerAnswersStep from './custom-messenger-answers-step';
import CustomMessengerConnectStep from './custom-messenger-connect-step';
import CustomMessengerHandoverStep from './custom-messenger-handover-step';
import CustomMessengerOverview from './custom-messenger-overview';
import CustomMessengerTestStep from './custom-messenger-test-step';

type CustomMessengerManagerProps = {
  connection: MessengerConnection | null;
  lastMessageLabel: string | null;
  children: ReactNode;
};

const STEPS = ['Connect Page', 'Choose answers', 'Hand over to staff', 'Test and turn on'];

const CustomMessengerManager = ({ connection, lastMessageLabel, children }: CustomMessengerManagerProps) => {
  const setup = useMessengerSetup(connection?.is_connected ?? false);
  const { view, failure, isPending } = setup;

  if (connection && view.kind === 'overview') {
    return (
      <CustomMessengerOverview
        connection={connection}
        lastMessageLabel={lastMessageLabel}
        failure={failure}
        isPending={isPending}
        onToggle={setup.toggleBot}
        onEdit={setup.startEdit}
        onDisconnect={(password) => setup.disconnect(connection.page_name, password)}
        onClearFailure={setup.clearFailure}
      >
        {children}
      </CustomMessengerOverview>
    );
  }

  const step = view.kind === 'overview' ? 1 : view.step;
  const isEditing = view.kind === 'edit';
  const stepProps = { failure, isPending, isEditing };

  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      {!isEditing && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">
            Step {step} of {STEPS.length}
          </p>
          <CustomStepper steps={STEPS} current={step} />
        </div>
      )}
      {step === 1 && (
        <CustomMessengerConnectStep
          failure={failure}
          isPending={isPending}
          shouldFocus={setup.hasMoved}
          onConnect={setup.connect}
        />
      )}
      {connection && step === 2 && (
        <CustomMessengerAnswersStep
          {...stepProps}
          connection={connection}
          onBack={isEditing ? setup.showOverview : undefined}
          onSave={setup.saveAnswers}
        />
      )}
      {connection && step === 3 && (
        <CustomMessengerHandoverStep
          {...stepProps}
          connection={connection}
          onBack={isEditing ? setup.showOverview : () => setup.goToStep(2)}
          onSave={setup.saveHandover}
        />
      )}
      {connection && step === 4 && (
        <CustomMessengerTestStep
          {...stepProps}
          firstMessage={connection.first_message}
          onBack={isEditing ? setup.showOverview : () => setup.goToStep(3)}
          onFinishLater={setup.showOverview}
          onTurnOn={setup.turnOn}
        />
      )}
    </div>
  );
};

export default CustomMessengerManager;
