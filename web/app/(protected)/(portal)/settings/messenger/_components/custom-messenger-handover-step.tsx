'use client';

import { useState } from 'react';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { type MessengerSettings, messengerScheduleSchema, messengerSettingsSchema } from '@/types/messenger';

import { HANDOVER_OPTIONS, SCHEDULE_LABELS } from '../_lib/messenger-options';

import CustomMessengerChoices from './custom-messenger-choices';
import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerHandoverStepProps = {
  settings: MessengerSettings;
  isEditing: boolean;
  onChange: (change: Partial<MessengerSettings>) => void;
  onBack: () => void;
  onContinue: () => void;
};

const CustomMessengerHandoverStep = ({
  settings,
  isEditing,
  onChange,
  onBack,
  onContinue,
}: CustomMessengerHandoverStepProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const result = messengerSettingsSchema.shape.first_message.safeParse(settings.first_message);

  const handleContinue = () => {
    setHasSubmitted(true);

    if (result.success) onContinue();
  };

  return (
    <CustomMessengerPanel
      title="When should staff take over?"
      description="The person is told a staff member will reply. Staff answer from the Facebook Page inbox."
      backLabel={isEditing ? 'Cancel' : 'Back'}
      onBack={onBack}
      actions={
        <Button type="button" onClick={handleContinue}>
          {isEditing ? 'Save changes' : 'Continue'}
        </Button>
      }
    >
      <CustomMessengerChoices
        id="messenger-handovers"
        legend="When staff take over"
        options={HANDOVER_OPTIONS}
        selected={settings.handovers}
        onChange={(handovers) => onChange({ handovers })}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="messenger-schedule">When the bot answers</Label>
        <Select
          value={settings.schedule}
          onValueChange={(schedule) => onChange({ schedule: messengerScheduleSchema.parse(schedule) })}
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
        error={hasSubmitted ? result.error?.issues[0]?.message : undefined}
      >
        <Textarea
          className="min-h-24 bg-background! px-3.5"
          value={settings.first_message}
          onChange={(event) => onChange({ first_message: event.target.value })}
        />
      </CustomField>
      <p className="text-sm text-muted-foreground">
        Facebook allows replies within 24 hours of a person’s last message. After that, only staff can reply, for up to
        7 days.
      </p>
    </CustomMessengerPanel>
  );
};

export default CustomMessengerHandoverStep;
