'use client';

import { useState } from 'react';
import { Ban, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { type MessengerPage, type MessengerSettings, messengerSettingsSchema } from '@/types/messenger';

import { ANSWER_OPTIONS } from '../_lib/messenger-options';

import CustomMessengerChoices from './custom-messenger-choices';
import CustomMessengerPageRow from './custom-messenger-page-row';
import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerAnswersStepProps = {
  page: MessengerPage;
  settings: MessengerSettings;
  isEditing: boolean;
  onChange: (change: Partial<MessengerSettings>) => void;
  onBack: () => void;
  onContinue: () => void;
};

const NEVER_SHARED = [
  'Anyone’s membership, visits, payments or contact details',
  'Height, weight or any health details',
  'Whether a person is at the gym right now',
] as const;

const CustomMessengerAnswersStep = ({
  page,
  settings,
  isEditing,
  onChange,
  onBack,
  onContinue,
}: CustomMessengerAnswersStepProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const result = messengerSettingsSchema.shape.answers.safeParse(settings.answers);

  const handleContinue = () => {
    setHasSubmitted(true);

    if (result.success) onContinue();
  };

  return (
    <CustomMessengerPanel
      title="What can the bot answer?"
      description="It only answers from what is already in this system, so it never makes up prices or promises. You can change this later."
      backLabel={isEditing ? 'Cancel' : 'Back'}
      onBack={onBack}
      actions={
        <Button type="button" onClick={handleContinue}>
          {isEditing ? 'Save changes' : 'Continue'}
        </Button>
      }
    >
      <div className="rounded-xl border bg-background p-4">
        <CustomMessengerPageRow name={page.name} description="Facebook Page, sample data" status="Connected" />
      </div>
      <CustomMessengerChoices
        id="messenger-answers"
        legend="What the bot can answer"
        options={ANSWER_OPTIONS}
        selected={settings.answers}
        error={hasSubmitted ? result.error?.issues[0]?.message : undefined}
        onChange={(answers) => onChange({ answers })}
      />
      <div className="flex flex-col gap-3 text-sm md:px-4">
        <h3 className="flex items-center gap-3 font-medium">
          <ShieldCheck aria-hidden="true" className="size-5 shrink-0" />
          Never shared, always on
        </h3>
        <ul className="flex flex-col gap-3">
          {NEVER_SHARED.map((item) => (
            <li key={item} className="flex items-center gap-3">
              <Ban aria-hidden="true" className="size-5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </CustomMessengerPanel>
  );
};

export default CustomMessengerAnswersStep;
