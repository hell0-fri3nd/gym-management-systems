import { Button } from '@/components/ui/button';
import type { MessengerSettings, MessengerTestRule } from '@/types/messenger';

import CustomMessengerPanel from './custom-messenger-panel';
import CustomMessengerTester from './custom-messenger-tester';

type CustomMessengerTestStepProps = {
  settings: MessengerSettings;
  rules: MessengerTestRule[];
  isEditing: boolean;
  onTest: () => void;
  onBack: () => void;
  onFinish: (shouldTurnOn: boolean) => void;
};

const CustomMessengerTestStep = ({
  settings,
  rules,
  isEditing,
  onTest,
  onBack,
  onFinish,
}: CustomMessengerTestStepProps) => (
  <CustomMessengerPanel
    title={isEditing ? 'Test the bot' : 'Try it before you turn it on'}
    description="Ask what a customer would ask. Nothing here is sent to Facebook."
    backLabel={isEditing ? 'Back to overview' : 'Back'}
    onBack={onBack}
    actions={
      !isEditing && (
        <>
          <Button type="button" variant="ghost" onClick={() => onFinish(false)}>
            Finish later
          </Button>
          <Button type="button" onClick={() => onFinish(true)}>
            Turn on the bot
          </Button>
        </>
      )
    }
  >
    <CustomMessengerTester settings={settings} rules={rules} onTest={onTest} />
  </CustomMessengerPanel>
);

export default CustomMessengerTestStep;
