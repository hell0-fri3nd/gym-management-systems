import type { Metadata } from 'next';

import CustomSettingsHeader from '@/components/custom/custom-settings-header';
import { reminderData } from '@/data/reminder';
import { requireRole } from '@/lib/session';

import CustomReminderSettings from './_components/custom-reminder-settings';
import CustomReminderStats from './_components/custom-reminder-stats';

export const metadata: Metadata = { title: 'Renewal reminders' };

const RemindersPage = async () => {
  await requireRole('/settings/reminders');

  const [settings, sampleMember, stats] = await Promise.all([
    reminderData.getSettings(),
    reminderData.getSampleMember(),
    reminderData.getStats(),
  ]);

  return (
    <>
      <CustomSettingsHeader activeTab="reminders" />
      <CustomReminderSettings initialSettings={settings} sampleMember={sampleMember}>
        <CustomReminderStats stats={stats} />
      </CustomReminderSettings>
    </>
  );
};

export default RemindersPage;
