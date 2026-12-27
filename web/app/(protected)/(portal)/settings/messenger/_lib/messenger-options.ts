import type {
  MessengerAnswers,
  MessengerConversation,
  MessengerHandover,
  MessengerSchedule,
  MessengerTopic,
} from '@/types/messenger';

type HandoverRule = Exclude<keyof MessengerHandover, 'answer_schedule' | 'first_message'>;

type Option<Name extends string> = { name: Name; label: string; summary: string; hint?: string };

export const ANSWER_OPTIONS: Option<keyof MessengerAnswers>[] = [
  { name: 'can_answer_opening_hours', label: 'Opening hours', summary: 'hours', hint: 'The next 7 days. Holidays included.' },
  { name: 'can_answer_prices', label: 'Packages and prices', summary: 'prices', hint: 'Only packages on sale.' },
  {
    name: 'can_answer_how_busy',
    label: 'How busy the gym is',
    summary: 'how busy',
    hint: 'Quiet, getting busy or busy. Never a head count.',
  },
  {
    name: 'can_answer_coaching_times',
    label: 'Open coaching times',
    summary: 'coaching times',
    hint: 'Coach names and free times. Never who booked.',
  },
  {
    name: 'can_answer_sign_up',
    label: 'How to sign up and pay',
    summary: 'how to sign up',
    hint: 'Front desk only, cash or GCash. No payment links.',
  },
];

export const HANDOVER_OPTIONS: Option<HandoverRule>[] = [
  { name: 'is_handover_on_request', label: 'They ask for a person', summary: 'asks for a person' },
  { name: 'is_handover_on_doubt', label: 'The bot is not sure of the answer', summary: 'bot not sure' },
  {
    name: 'is_handover_on_sensitive',
    label: 'They mention a complaint, refund or injury',
    summary: 'complaint, refund or injury',
  },
];

export const SCHEDULE_LABELS = { always: 'Always' } as const satisfies Record<MessengerSchedule, string>;

export const TOPIC_LABELS = {
  opening_hours: 'Opening hours',
  prices: 'Packages and prices',
  how_busy: 'How busy it is',
  coaching_times: 'Open coaching times',
  sign_up: 'How to sign up',
} as const satisfies Record<MessengerTopic, string>;

export const HANDLED_BY = {
  bot: { tone: 'neutral', label: 'Bot' },
  waiting_for_staff: { tone: 'expiring', label: 'Waiting for staff' },
  staff_replied: { tone: 'active', label: 'Staff replied' },
} as const satisfies Record<
  MessengerConversation['status'],
  { tone: 'neutral' | 'expiring' | 'active'; label: string }
>;

export const summarize = <Name extends string>(options: Option<Name>[], values: Record<Name, boolean>): string => {
  const summary = options
    .filter(({ name }) => values[name])
    .map((option) => option.summary)
    .join(', ');

  return summary ? `${summary.charAt(0).toUpperCase()}${summary.slice(1)}` : 'Nothing picked';
};
