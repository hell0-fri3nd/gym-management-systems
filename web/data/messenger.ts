import 'server-only';

import type { MessengerActivity, MessengerPage, MessengerSettings, MessengerTestRule } from '@/types/messenger';

const SAMPLE_PAGE: MessengerPage = {
  name: 'Sample Gym',
  last_message_label: '2 minutes ago',
  connected_on: '2026-12-26',
};

const SAMPLE_SETTINGS: MessengerSettings = {
  answers: ['hours', 'prices', 'how_busy', 'coaching_times', 'sign_up'],
  handovers: ['asks_for_person', 'not_sure', 'complaint_refund_injury'],
  schedule: 'always',
  first_message:
    'Hi! This is Sample Gym’s auto-reply. Ask me about prices, opening hours or how busy it is. Type “staff” anytime to talk to a person.',
};

const SAMPLE_ACTIVITY: MessengerActivity = {
  conversation_count: 38,
  bot_answered_count: 31,
  waiting: [{ id: 'mark', person: 'Mark T.', topic: 'freezing a membership', hours_left: 21 }],
  conversations: [
    { id: 'joanna', time_label: '7:58 PM', person: 'Joanna R.', topic: 'Monthly price', handled_by: 'bot' },
    { id: 'lea', time_label: '6:15 PM', person: 'Lea S.', topic: 'Is it busy now?', handled_by: 'bot' },
    { id: 'carlo', time_label: '4:02 PM', person: 'Carlo D.', topic: 'Coaching with Coach Paolo', handled_by: 'staff' },
  ],
};

const SAMPLE_TEST_RULES: MessengerTestRule[] = [
  { kind: 'handover', id: 'refund', keywords: ['refund'], trigger: 'complaint_refund_injury', reason: 'refund' },
  { kind: 'handover', id: 'complaint', keywords: ['complain'], trigger: 'complaint_refund_injury', reason: 'complaint' },
  { kind: 'handover', id: 'injury', keywords: ['injur', 'hurt'], trigger: 'complaint_refund_injury', reason: 'injury' },
  {
    kind: 'handover',
    id: 'person',
    keywords: ['staff', 'person', 'human'],
    trigger: 'asks_for_person',
    reason: 'asked for a person',
  },
  {
    kind: 'private',
    id: 'membership',
    keywords: ['my membership', 'my account', 'my payment', 'my visit'],
    reply: 'I can’t check memberships here. Sign in to the member app to see yours, or type “staff” and someone will help.',
  },
  {
    kind: 'answer',
    id: 'coaching',
    keywords: ['coach'],
    answer: 'coaching_times',
    reply: 'Coach Paolo has open times this week. Book in the member app or at the front desk.',
  },
  {
    kind: 'answer',
    id: 'busy',
    keywords: ['busy', 'crowded', 'puno'],
    answer: 'how_busy',
    reply: 'It is getting busy right now.',
  },
  {
    kind: 'answer',
    id: 'sign-up',
    keywords: ['sign up', 'join', 'register', 'pay'],
    answer: 'sign_up',
    reply: 'Sign up at the front desk. You can pay with cash or GCash.',
  },
  {
    kind: 'answer',
    id: 'prices',
    keywords: ['how much', 'price', 'magkano', 'monthly', 'weekly', 'annual', 'day pass'],
    answer: 'prices',
    reply: 'Day pass is ₱150, Weekly is ₱500, Monthly is ₱1,500 and Annual is ₱9,000.',
  },
  {
    kind: 'answer',
    id: 'hours',
    keywords: ['open', 'hours', 'sunday', 'bukas', 'close'],
    answer: 'hours',
    reply: 'We are open every day, Sunday included, 8 AM to 8 PM.',
  },
];

export const messengerData = {
  getPage: async (): Promise<MessengerPage> => SAMPLE_PAGE,
  getSettings: async (): Promise<MessengerSettings> => SAMPLE_SETTINGS,
  getActivity: async (): Promise<MessengerActivity> => SAMPLE_ACTIVITY,
  listTestRules: async (): Promise<MessengerTestRule[]> => SAMPLE_TEST_RULES,
};
