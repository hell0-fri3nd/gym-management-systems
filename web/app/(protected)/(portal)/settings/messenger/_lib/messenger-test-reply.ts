import type { MessengerSettings, MessengerTestRule } from '@/types/messenger';

type TestReply = { text: string; handoverReason?: string };

const HANDOVER_TEXT = 'I’ll pass this to our staff. Someone will reply here soon.';
const FALLBACK_TEXT = 'I can’t answer that here. Ask me about something else, or visit the front desk.';

const createHandover = (
  trigger: MessengerSettings['handovers'][number],
  reason: string,
  settings: MessengerSettings,
): TestReply =>
  settings.handovers.includes(trigger) ? { text: HANDOVER_TEXT, handoverReason: reason } : { text: FALLBACK_TEXT };

export const getTestReply = (
  message: string,
  rules: MessengerTestRule[],
  settings: MessengerSettings,
): TestReply => {
  const text = message.toLowerCase();
  const rule = rules.find(({ keywords }) => keywords.some((keyword) => text.includes(keyword)));

  if (rule?.kind === 'handover') return createHandover(rule.trigger, rule.reason, settings);
  if (rule?.kind === 'private') return { text: rule.reply };
  if (rule?.kind === 'answer' && settings.answers.includes(rule.answer)) return { text: rule.reply };

  return createHandover('not_sure', 'bot not sure', settings);
};
