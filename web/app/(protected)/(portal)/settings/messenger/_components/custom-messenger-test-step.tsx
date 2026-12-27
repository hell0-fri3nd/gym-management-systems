import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import type { ActionFailure } from '@/types/action';

import CustomMessengerPanel from './custom-messenger-panel';
import CustomMessengerTester from './custom-messenger-tester';

type CustomMessengerTestStepProps = {
  firstMessage: string;
  failure: ActionFailure | null;
  isPending: boolean;
  isEditing: boolean;
  onBack: () => void;
  onFinishLater: () => void;
  onTurnOn: () => void;
};

const CustomMessengerTestStep = ({
  firstMessage,
  failure,
  isPending,
  isEditing,
  onBack,
  onFinishLater,
  onTurnOn,
}: CustomMessengerTestStepProps) => (
  <CustomMessengerPanel
    title={isEditing ? 'Test the bot' : 'Try it before you turn it on'}
    description="Pick what a customer would ask about. Nothing here is sent to Facebook."
    backLabel={isEditing ? 'Back to overview' : 'Back'}
    onBack={onBack}
    actions={
      !isEditing && (
        <>
          <Button type="button" variant="ghost" disabled={isPending} onClick={onFinishLater}>
            Finish later
          </Button>
          <Button type="button" disabled={isPending} onClick={onTurnOn}>
            {isPending ? 'Saving…' : 'Turn on the bot'}
          </Button>
        </>
      )
    }
  >
    <CustomMessengerTester firstMessage={firstMessage} />
    {failure && <CustomFormMessage message={failure.error} />}
  </CustomMessengerPanel>
);

export default CustomMessengerTestStep;
