'use client';

import type { ReactNode } from 'react';

import CustomStepper from '@/components/custom/custom-stepper';
import type { MessengerPage, MessengerSettings, MessengerTestRule, MessengerWaiting } from '@/types/messenger';

import { useMessengerSetup } from '../_lib/use-messenger-setup';

import CustomMessengerAnswersStep from './custom-messenger-answers-step';
import CustomMessengerConnectStep from './custom-messenger-connect-step';
import CustomMessengerHandoverStep from './custom-messenger-handover-step';
import CustomMessengerOverview from './custom-messenger-overview';
import CustomMessengerTestStep from './custom-messenger-test-step';

type CustomMessengerManagerProps = {
  page: MessengerPage;
  initialSettings: MessengerSettings;
  waiting: MessengerWaiting[];
  testRules: MessengerTestRule[];
  children: ReactNode;
};

const STEPS = ['Connect Page', 'Choose answers', 'Hand over to staff', 'Test and turn on'];

const CustomMessengerManager = ({
  page,
  initialSettings,
  waiting,
  testRules,
  children,
}: CustomMessengerManagerProps) => {
  const setup = useMessengerSetup(initialSettings, page.name);
  const { view, draft } = setup;

  if (view.kind === 'overview') {
    return (
      <CustomMessengerOverview
        page={page}
        settings={setup.settings}
        waiting={waiting}
        isOn={setup.isOn}
        testedOn={setup.testedOn}
        onToggle={setup.toggleBot}
        onEdit={setup.startEdit}
        onDisconnect={setup.disconnect}
      >
        {children}
      </CustomMessengerOverview>
    );
  }

  const isEditing = view.kind === 'edit';
  const editProps = { isEditing, settings: draft, onChange: setup.changeDraft };

  return (
    <div className="flex w-full max-w-3xl flex-col gap-6">
      {!isEditing && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">
            Step {view.step} of {STEPS.length}
          </p>
          <CustomStepper steps={STEPS} current={view.step} />
        </div>
      )}
      {view.step === 1 && <CustomMessengerConnectStep shouldFocus={setup.hasMoved} onConnect={setup.connect} />}
      {view.step === 2 && (
        <CustomMessengerAnswersStep
          {...editProps}
          page={page}
          onBack={isEditing ? setup.cancelEdit : () => setup.goToStep(1)}
          onContinue={isEditing ? setup.saveEdit : () => setup.goToStep(3)}
        />
      )}
      {view.step === 3 && (
        <CustomMessengerHandoverStep
          {...editProps}
          onBack={isEditing ? setup.cancelEdit : () => setup.goToStep(2)}
          onContinue={isEditing ? setup.saveEdit : () => setup.goToStep(4)}
        />
      )}
      {view.step === 4 && (
        <CustomMessengerTestStep
          isEditing={isEditing}
          settings={draft}
          rules={testRules}
          onTest={setup.markTested}
          onBack={isEditing ? setup.cancelEdit : () => setup.goToStep(3)}
          onFinish={setup.finish}
        />
      )}
    </div>
  );
};

export default CustomMessengerManager;
