import type { Metadata } from 'next';

import CustomSettingsHeader from '@/components/custom/custom-settings-header';
import { reminderData } from '@/data/reminder';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';

import CustomReminderSettings from './_components/custom-reminder-settings';
import CustomReminderStats from './_components/custom-reminder-stats';
import { createSample } from './_lib/reminder-message';

export const metadata: Metadata = { title: 'Renewal reminders' };

const RemindersPage = async () => {
  const { name } = await requireRole('/settings/reminders');
  const { channels_this_month, failure_reasons_this_month, ...settings } = await reminderData.getSettings();

  return (
    <>
      <CustomSettingsHeader activeTab="reminders" />
      <CustomReminderSettings initialSettings={settings} sample={createSample(name, getGymToday())}>
        <CustomReminderStats stats={{ channels_this_month, failure_reasons_this_month }} />
      </CustomReminderSettings>
    </>
  );
};

export default RemindersPage;
