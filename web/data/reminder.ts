import 'server-only';

import { apiFetch } from '@/data/api-client';
import {
  type ReminderSettings,
  type ReminderSettingsResponse,
  reminderSettingsResponseSchema,
  type ReminderTest,
  reminderTestSchema,
} from '@/types/reminder';

const SETTINGS_PATH = '/reminder-settings';

export const reminderData = {
  getSettings: (): Promise<ReminderSettingsResponse> =>
    apiFetch(SETTINGS_PATH, { schema: reminderSettingsResponseSchema }),

  saveSettings: (settings: ReminderSettings): Promise<ReminderSettingsResponse> =>
    apiFetch(SETTINGS_PATH, { method: 'PUT', body: settings, schema: reminderSettingsResponseSchema }),

  sendTest: (): Promise<ReminderTest> =>
    apiFetch(`${SETTINGS_PATH}/test`, { method: 'POST', schema: reminderTestSchema }),
};
