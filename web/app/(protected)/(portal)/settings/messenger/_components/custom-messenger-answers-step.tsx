'use client';

import { useState } from 'react';
import { Ban, ShieldCheck } from 'lucide-react';

import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import type { ActionFailure } from '@/types/action';
import { type MessengerAnswers, messengerAnswersFormSchema, type MessengerConnection } from '@/types/messenger';

import CustomSettingChoices from '../../_components/custom-setting-choices';
import { ANSWER_OPTIONS } from '../_lib/messenger-options';

import CustomMessengerPageRow from './custom-messenger-page-row';
import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerAnswersStepProps = {
  connection: MessengerConnection;
  failure: ActionFailure | null;
  isPending: boolean;
  isEditing: boolean;
  onBack?: () => void;
  onSave: (answers: MessengerAnswers) => void;
};

const NEVER_SHARED = [
  'Anyone’s membership, visits, payments or contact details',
  'Height, weight or any health details',
  'Whether a person is at the gym right now',
] as const;

const CustomMessengerAnswersStep = ({
  connection,
  failure,
  isPending,
  isEditing,
  onBack,
  onSave,
}: CustomMessengerAnswersStepProps) => {
  const [answers, setAnswers] = useState<MessengerAnswers>({
    can_answer_opening_hours: connection.can_answer_opening_hours,
    can_answer_prices: connection.can_answer_prices,
    can_answer_how_busy: connection.can_answer_how_busy,
    can_answer_coaching_times: connection.can_answer_coaching_times,
    can_answer_sign_up: connection.can_answer_sign_up,
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const result = messengerAnswersFormSchema.safeParse(answers);

  const handleSave = () => {
    setHasSubmitted(true);

    if (result.success) onSave(result.data);
  };

  return (
    <CustomMessengerPanel
      title="What can the bot answer?"
      description="It only answers from what is already in this system, so it never makes up prices or promises. You can change this later."
      backLabel="Cancel"
      onBack={onBack}
      actions={
        <Button type="button" disabled={isPending} onClick={handleSave}>
          {isPending && 'Saving…'}
          {!isPending && (isEditing ? 'Save changes' : 'Continue')}
        </Button>
      }
    >
      <div className="rounded-xl border bg-background p-4">
        <CustomMessengerPageRow
          name={connection.page_name}
          description={`Facebook Page ${connection.page_id}`}
          status="Connected"
        />
      </div>
      <CustomSettingChoices
        id="messenger-answers"
        legend="What the bot can answer"
        isLegendHidden
        options={ANSWER_OPTIONS}
        values={answers}
        error={hasSubmitted ? result.error?.issues[0]?.message : undefined}
        onToggle={(name, isChecked) => setAnswers((current) => ({ ...current, [name]: isChecked }))}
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
      {failure && <CustomFormMessage message={failure.error} />}
    </CustomMessengerPanel>
  );
};

export default CustomMessengerAnswersStep;
