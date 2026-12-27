import 'server-only';

import type { ReminderSampleMember, ReminderSettings, ReminderStats } from '@/types/reminder';

const SAMPLE_SETTINGS: ReminderSettings = {
  is_on: true,
  timings: ['7_days_before', '3_days_before', '3_days_after'],
  channels: ['in_app', 'text', 'email'],
  send_at: '10:00',
  message:
    'Hi [first name], your [package] gym membership ends on [end date]. Renew at the front desk to keep your schedule. Reply STOP to stop these reminders.',
};

const SAMPLE_MEMBER: ReminderSampleMember = {
  first_name: 'Maria',
  package_name: 'Monthly',
  end_date: '2026-12-31',
  days_left: 5,
};

const SAMPLE_STATS: ReminderStats = {
  sent_in_app: 58,
  sent_texts: 41,
  sent_emails: 12,
  failed: 3,
  failed_reason: 'wrong number',
  renewed: 29,
  renewed_of: 41,
  turned_off: 2,
};

export const reminderData = {
  getSettings: async (): Promise<ReminderSettings> => SAMPLE_SETTINGS,
  getSampleMember: async (): Promise<ReminderSampleMember> => SAMPLE_MEMBER,
  getStats: async (): Promise<ReminderStats> => SAMPLE_STATS,
};
