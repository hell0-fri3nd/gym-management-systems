import { type SubmitEvent, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { saveReminderSettings, sendTestReminder } from '@/actions/reminder';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type ReminderSettings, reminderSettingsFormSchema } from '@/types/reminder';

export const useReminderSettings = (initialSettings: ReminderSettings) => {
  const [settings, setSettings] = useState(initialSettings);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [isTesting, startTesting] = useTransition();

  const result = reminderSettingsFormSchema.safeParse(settings);
  const formErrors = hasSubmitted && !result.success ? getFieldErrors(result.error) : {};
  const errors: Partial<Record<string, string>> = { ...failure?.fieldErrors, ...formErrors };

  const changeSettings = (change: Partial<ReminderSettings>) => {
    setFailure(null);
    setSettings((current) => ({ ...current, ...change }));
  };

  const save = (input: ReminderSettings) =>
    startSaving(async () => {
      const nextFailure = await saveReminderSettings(input);

      setFailure(nextFailure);

      if (nextFailure) return;

      toast.success('Reminder settings saved', {
        description: input.is_enabled ? 'The next reminders use them.' : 'Reminders are off. Nobody gets a message.',
      });
    });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (result.success) save(result.data);
  };

  const handleTest = () =>
    startTesting(async () => {
      const test = await sendTestReminder();

      if (!test.ok) {
        toast.error("Couldn't send the test", { description: test.error, duration: Infinity });
        return;
      }

      if (test.data.is_sent) {
        toast.success('Test sent to your number');
        return;
      }

      toast.error('No text was sent', { description: test.data.failure_reason ?? undefined, duration: Infinity });
    });

  return { settings, errors, failure, isSaving, isTesting, changeSettings, handleSubmit, handleTest };
};
