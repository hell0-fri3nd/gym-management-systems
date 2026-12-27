'use client';

import { type ReactNode, type SubmitEvent, useState } from 'react';
import { toast } from 'sonner';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { getFieldErrors } from '@/lib/validation';
import { type ReminderSampleMember, type ReminderSettings, reminderSettingsSchema } from '@/types/reminder';

import CustomReminderChoices from './custom-reminder-choices';
import CustomReminderPreview from './custom-reminder-preview';

type CustomReminderSettingsProps = {
  initialSettings: ReminderSettings;
  sampleMember: ReminderSampleMember;
  children: ReactNode;
};

const TIMING_OPTIONS = [
  { value: '7_days_before', label: '7 days before it ends' },
  { value: '3_days_before', label: '3 days before it ends' },
  { value: 'on_the_day', label: 'On the day it ends' },
  { value: '3_days_after', label: '3 days after it ended', hint: 'One last message. No more after this.' },
] as const;

const CHANNEL_OPTIONS = [
  {
    value: 'in_app',
    label: 'In the app',
    hint: 'A notice on the member’s home screen, plus a phone notification if they allowed it',
  },
  { value: 'text', label: 'Text message', hint: 'To the contact number on file' },
  { value: 'email', label: 'Email', hint: 'Only if the member gave one' },
] as const;

const CustomReminderSettings = ({ initialSettings, sampleMember, children }: CustomReminderSettingsProps) => {
  const [settings, setSettings] = useState(initialSettings);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const result = reminderSettingsSchema.safeParse(settings);
  const errors = hasSubmitted && !result.success ? getFieldErrors(result.error) : {};

  const handleChange = (change: Partial<ReminderSettings>) => setSettings((current) => ({ ...current, ...change }));

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!result.success) return;

    toast.success('Reminder settings saved', {
      description: result.data.is_on ? 'The next reminders use them.' : 'Reminders are off. Nobody gets a message.',
    });
  };

  const handleTest = () =>
    toast.info('No text was sent', { description: 'This screen uses sample data. Text messages are not connected yet.' });

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-8">
        <div className="flex items-center justify-between gap-4 border-b pb-8">
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor="reminders-on" className="text-sm font-medium">
              Send renewal reminders
            </label>
            <p id="reminders-on-hint" className="text-sm text-muted-foreground">
              Members get a message before their membership ends.
            </p>
          </div>
          <Switch
            id="reminders-on"
            aria-describedby="reminders-on-hint"
            checked={settings.is_on}
            onCheckedChange={(isOn) => handleChange({ is_on: isOn })}
          />
        </div>
        <CustomReminderChoices
          id="reminder-timings"
          legend="When to send"
          options={TIMING_OPTIONS}
          selected={settings.timings}
          error={errors.timings}
          onChange={(timings) => handleChange({ timings })}
        />
        <CustomReminderChoices
          id="reminder-channels"
          legend="Send by"
          options={CHANNEL_OPTIONS}
          selected={settings.channels}
          error={errors.channels}
          onChange={(channels) => handleChange({ channels })}
        />
        <CustomField
          id="reminder-send-at"
          label="Send at"
          hint="No messages before 8 AM or after 8 PM."
          error={errors.send_at}
        >
          <Input
            type="time"
            min="08:00"
            max="20:00"
            className="max-w-52"
            value={settings.send_at}
            onChange={(event) => handleChange({ send_at: event.target.value })}
          />
        </CustomField>
        <CustomField
          id="reminder-message"
          label="Message"
          hint="Words in brackets fill in by themselves. Texts over 160 characters cost two messages."
          error={errors.message}
        >
          <Textarea
            className="min-h-28 px-3.5"
            value={settings.message}
            onChange={(event) => handleChange({ message: event.target.value })}
          />
        </CustomField>
        <div className="flex flex-col gap-2 md:flex-row">
          <Button type="submit">Save changes</Button>
          <Button type="button" variant="secondary" onClick={handleTest}>
            Send a test to my number
          </Button>
        </div>
      </form>
      <div className="flex min-w-0 flex-col gap-4">
        <CustomReminderPreview message={settings.message} member={sampleMember} />
        {children}
      </div>
    </div>
  );
};

export default CustomReminderSettings;
