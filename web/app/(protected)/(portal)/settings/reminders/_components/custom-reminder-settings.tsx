'use client';

import type { ReactNode } from 'react';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { ReminderSample, ReminderSettings } from '@/types/reminder';

import CustomSettingChoices from '../../_components/custom-setting-choices';
import { CHANNEL_OPTIONS, TIMING_OPTIONS } from '../_lib/reminder-options';
import { useReminderSettings } from '../_lib/use-reminder-settings';

import CustomReminderPreview from './custom-reminder-preview';

type CustomReminderSettingsProps = {
  initialSettings: ReminderSettings;
  sample: ReminderSample;
  children: ReactNode;
};

const CustomReminderSettings = ({ initialSettings, sample, children }: CustomReminderSettingsProps) => {
  const { settings, errors, failure, isSaving, isTesting, changeSettings, handleSubmit, handleTest } =
    useReminderSettings(initialSettings);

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
            checked={settings.is_enabled}
            onCheckedChange={(isEnabled) => changeSettings({ is_enabled: isEnabled })}
          />
        </div>
        <CustomSettingChoices
          id="reminder-timings"
          legend="When to send"
          options={TIMING_OPTIONS}
          values={settings}
          error={errors.timings}
          onToggle={(name, isChecked) => changeSettings({ [name]: isChecked })}
          className="border-b pb-8"
        />
        <CustomSettingChoices
          id="reminder-channels"
          legend="Send by"
          options={CHANNEL_OPTIONS}
          values={settings}
          error={errors.channels}
          onToggle={(name, isChecked) => changeSettings({ [name]: isChecked })}
          className="border-b pb-8"
        />
        <CustomField
          id="reminder-send-at"
          label="Send at"
          hint="No messages before 8 AM or after 8 PM."
          error={errors.send_time}
        >
          <Input
            type="time"
            min="08:00"
            max="20:00"
            className="max-w-52"
            value={settings.send_time}
            onChange={(event) => changeSettings({ send_time: event.target.value })}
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
            onChange={(event) => changeSettings({ message: event.target.value })}
          />
        </CustomField>
        {failure && <CustomFormMessage message={failure.error} />}
        <div className="flex flex-col gap-2 md:flex-row">
          <Button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </Button>
          <Button type="button" variant="secondary" disabled={isSaving || isTesting} onClick={handleTest}>
            {isTesting ? 'Sending…' : 'Send a test to my number'}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">The test uses the saved message.</p>
      </form>
      <div className="flex min-w-0 flex-col gap-4">
        <CustomReminderPreview message={settings.message} sample={sample} />
        {children}
      </div>
    </div>
  );
};

export default CustomReminderSettings;
