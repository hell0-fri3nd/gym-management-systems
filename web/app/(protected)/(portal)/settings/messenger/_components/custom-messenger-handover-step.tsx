'use client';

import { useState } from 'react';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { ActionFailure } from '@/types/action';
import {
  type MessengerConnection,
  type MessengerHandover,
  messengerHandoverFormSchema,
  messengerScheduleSchema,
} from '@/types/messenger';

import CustomSettingChoices from '../../_components/custom-setting-choices';
import { HANDOVER_OPTIONS, SCHEDULE_LABELS } from '../_lib/messenger-options';

import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerHandoverStepProps = {
  connection: MessengerConnection;
  failure: ActionFailure | null;
  isPending: boolean;
  isEditing: boolean;
  onBack: () => void;
  onSave: (handover: MessengerHandover) => void;
};

const CustomMessengerHandoverStep = ({
  connection,
  failure,
  isPending,
  isEditing,
  onBack,
  onSave,
}: CustomMessengerHandoverStepProps) => {
  const [handover, setHandover] = useState<MessengerHandover>({
    is_handover_on_request: connection.is_handover_on_request,
    is_handover_on_doubt: connection.is_handover_on_doubt,
    is_handover_on_sensitive: connection.is_handover_on_sensitive,
    answer_schedule: connection.answer_schedule,
    first_message: connection.first_message,
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const result = messengerHandoverFormSchema.safeParse(handover);
  const formError = hasSubmitted ? result.error?.issues[0]?.message : undefined;

  const handleChange = (change: Partial<MessengerHandover>) => setHandover((current) => ({ ...current, ...change }));

  const handleSave = () => {
    setHasSubmitted(true);

    if (result.success) onSave(result.data);
  };

  return (
    <CustomMessengerPanel
      title="When should staff take over?"
      description="The person is told a staff member will reply. Staff answer from the Facebook Page inbox."
      backLabel={isEditing ? 'Cancel' : 'Back'}
      onBack={onBack}
      actions={
        <Button type="button" disabled={isPending} onClick={handleSave}>
          {isPending && 'Saving…'}
          {!isPending && (isEditing ? 'Save changes' : 'Continue')}
        </Button>
      }
    >
      <CustomSettingChoices
        id="messenger-handovers"
        legend="When staff take over"
        isLegendHidden
        options={HANDOVER_OPTIONS}
        values={handover}
        onToggle={(name, isChecked) => handleChange({ [name]: isChecked })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="messenger-schedule">When the bot answers</Label>
        <Select
          value={handover.answer_schedule}
          onValueChange={(schedule) => handleChange({ answer_schedule: messengerScheduleSchema.parse(schedule) })}
        >
          <SelectTrigger id="messenger-schedule" className="w-full bg-background! text-base md:text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {messengerScheduleSchema.options.map((schedule) => (
              <SelectItem key={schedule} value={schedule}>
                {SCHEDULE_LABELS[schedule]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <CustomField
        id="messenger-first-message"
        label="First message"
        hint="It always says it is an auto-reply."
        error={formError ?? failure?.fieldErrors?.first_message}
      >
        <Textarea
          className="min-h-24 bg-background! px-3.5"
          value={handover.first_message}
          onChange={(event) => handleChange({ first_message: event.target.value })}
        />
      </CustomField>
      <p className="text-sm text-muted-foreground">
        Facebook allows automatic replies within 24 hours of a person’s last message. After that, only staff can reply,
        for up to 7 days.
      </p>
      {failure && <CustomFormMessage message={failure.error} />}
    </CustomMessengerPanel>
  );
};

export default CustomMessengerHandoverStep;
