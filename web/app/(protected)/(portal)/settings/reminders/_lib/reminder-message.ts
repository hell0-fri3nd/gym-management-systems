import { formatDate } from '@/lib/format';
import type { ReminderSampleMember } from '@/types/reminder';

const SINGLE_TEXT_LENGTH = 160;
const JOINED_TEXT_LENGTH = 153;

export const formatEndDate = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'short', day: 'numeric' });

export const fillMessage = (message: string, member: ReminderSampleMember): string =>
  message
    .replaceAll('[first name]', member.first_name)
    .replaceAll('[package]', member.package_name)
    .replaceAll('[end date]', formatEndDate(member.end_date));

export const describeLength = (message: string): string => {
  const { length } = message;
  const textCount = length <= SINGLE_TEXT_LENGTH ? 1 : Math.ceil(length / JOINED_TEXT_LENGTH);

  return `${length} ${length === 1 ? 'character' : 'characters'}, ${textCount} text ${textCount === 1 ? 'message' : 'messages'}`;
};
