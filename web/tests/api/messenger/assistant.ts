import { read } from '../support/client';

import { CONNECTION_PATH } from './connection';
import { assistantAnswerSchema, conversationPageSchema } from './schemas';

export const HANDOVER = "Automatic reply: I'll pass this to our staff. Someone will reply here soon.";
export const ANSWERS = {
  opening_hours: /^Automatic reply: Our opening hours:(\n[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}: .+){1,7}$/,
  prices: /^Automatic reply: Our packages:(\n.+, \d+ (day|session)s?: PHP [\d,]+\.\d{2})+$/,
  how_busy: /^Automatic reply: The gym is (quiet|getting busy|busy|closed) right now\.$/,
  coaching_times: /^Automatic reply: Free coaching times:(\nCoach \S+: .+)+$/,
  sign_up: /^Automatic reply: Sign up and pay at the front desk, with cash or GCash\. We never send payment links\.$/,
} as const;

export const askAssistant = (topic: string) =>
  read('admin', 'POST', `${CONNECTION_PATH}/test`, assistantAnswerSchema, { data: { topic } });

export const findConversations = async (sentAt: number) => {
  const { items } = await read('staff', 'GET', '/messenger/conversations?size=100', conversationPageSchema);

  return items.filter(({ last_message_at: lastMessageAt }) => Date.parse(lastMessageAt) === sentAt);
};
