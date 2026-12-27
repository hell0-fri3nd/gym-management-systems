import type { MessengerSettings } from '@/types/messenger';

type Option<Value extends string> = { value: Value; label: string; summary: string; hint?: string };

export const ANSWER_OPTIONS: Option<MessengerSettings['answers'][number]>[] = [
  { value: 'hours', label: 'Opening hours', summary: 'hours', hint: 'From Settings. Holidays included.' },
  { value: 'prices', label: 'Packages and prices', summary: 'prices', hint: 'Only packages on sale.' },
  {
    value: 'how_busy',
    label: 'How busy the gym is',
    summary: 'how busy',
    hint: 'Quiet, getting busy or busy. Never a head count.',
  },
  {
    value: 'coaching_times',
    label: 'Open coaching times',
    summary: 'coaching times',
    hint: 'Coach names and free times. Never who booked.',
  },
  {
    value: 'sign_up',
    label: 'How to sign up and pay',
    summary: 'how to sign up',
    hint: 'Front desk only, cash or GCash. No payment links.',
  },
];

export const HANDOVER_OPTIONS: Option<MessengerSettings['handovers'][number]>[] = [
  { value: 'asks_for_person', label: 'They ask for a person', summary: 'asks for a person' },
  { value: 'not_sure', label: 'The bot is not sure of the answer', summary: 'bot not sure' },
  {
    value: 'complaint_refund_injury',
    label: 'They mention a complaint, refund or injury',
    summary: 'complaint, refund or injury',
  },
];

export const SCHEDULE_LABELS = { always: 'Always' } as const satisfies Record<MessengerSettings['schedule'], string>;

export const summarize = <Value extends string>(options: Option<Value>[], selected: Value[]): string => {
  const summary = options
    .filter(({ value }) => selected.includes(value))
    .map((option) => option.summary)
    .join(', ');

  return summary ? `${summary.charAt(0).toUpperCase()}${summary.slice(1)}` : 'Nothing picked';
};
