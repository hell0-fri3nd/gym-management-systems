import { addDays, formatDate } from '@/lib/format';
import { REMINDER_PLACEHOLDERS, type ReminderSample } from '@/types/reminder';

const SINGLE_TEXT_LENGTH = 160;
const JOINED_TEXT_LENGTH = 153;
const TEST_PACKAGE_NAME = 'Monthly';
const TEST_DAYS_LEFT = 7;

export const createSample = (name: string, today: string): ReminderSample => ({
  first_name: name.trim().split(/\s+/).at(0) ?? name,
  package_name: TEST_PACKAGE_NAME,
  ends_on: addDays(today, TEST_DAYS_LEFT),
});

export const formatEndDate = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' });

export const fillMessage = (message: string, sample: ReminderSample): string => {
  const values = {
    '[first name]': sample.first_name,
    '[package]': sample.package_name,
    '[end date]': formatEndDate(sample.ends_on),
  } as const satisfies Record<(typeof REMINDER_PLACEHOLDERS)[number], string>;

  return message.replace(/\[[^\]]*\]/g, (match) => {
    const placeholder = REMINDER_PLACEHOLDERS.find((known) => known === match);

    return placeholder ? values[placeholder] : match;
  });
};

export const describeLength = (message: string): string => {
  const { length } = message;
  const textCount = length <= SINGLE_TEXT_LENGTH ? 1 : Math.ceil(length / JOINED_TEXT_LENGTH);

  return `${length} ${length === 1 ? 'character' : 'characters'}, ${textCount} text ${textCount === 1 ? 'message' : 'messages'}`;
};
