export const TIMING_OPTIONS = [
  { name: 'is_7_days_before_enabled', label: '7 days before it ends' },
  { name: 'is_3_days_before_enabled', label: '3 days before it ends' },
  { name: 'is_end_day_enabled', label: 'On the day it ends' },
  { name: 'is_3_days_after_enabled', label: '3 days after it ended', hint: 'One last message. No more after this.' },
] as const;

export const CHANNEL_OPTIONS = [
  {
    name: 'is_app_enabled',
    label: 'In the app',
    hint: 'A notice on the member’s home screen, plus a phone notification if they allowed it',
  },
  { name: 'is_text_enabled', label: 'Text message', hint: 'To the contact number on file' },
  { name: 'is_email_enabled', label: 'Email', hint: 'Only if the member gave one' },
] as const;
