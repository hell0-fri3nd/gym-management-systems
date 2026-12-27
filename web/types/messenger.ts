import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';

export const messengerAnswerSchema = z.enum(['hours', 'prices', 'how_busy', 'coaching_times', 'sign_up']);
export const messengerHandoverSchema = z.enum(['asks_for_person', 'not_sure', 'complaint_refund_injury']);
export const messengerScheduleSchema = z.enum(['always']);

export const messengerSettingsSchema = z.object({
  answers: z.array(messengerAnswerSchema).min(1, 'Pick at least one thing the bot can answer.'),
  handovers: z.array(messengerHandoverSchema),
  schedule: messengerScheduleSchema,
  first_message: requiredTextSchema('Enter a first message.').regex(
    /\bauto(mat|[\s-]?repl)/i,
    'Say it is an auto-reply, so people know they are not talking to a person.',
  ),
});

export const messengerPageSchema = z.object({
  name: z.string(),
  last_message_label: z.string(),
  connected_on: z.string(),
});

export const messengerWaitingSchema = z.object({
  id: z.string(),
  person: z.string(),
  topic: z.string(),
  hours_left: z.number().int(),
});

export const messengerConversationSchema = z.object({
  id: z.string(),
  time_label: z.string(),
  person: z.string(),
  topic: z.string(),
  handled_by: z.enum(['bot', 'staff']),
});

export const messengerActivitySchema = z.object({
  conversation_count: z.number().int(),
  bot_answered_count: z.number().int(),
  waiting: z.array(messengerWaitingSchema),
  conversations: z.array(messengerConversationSchema),
});

export const messengerTestRuleSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('handover'),
    id: z.string(),
    keywords: z.array(z.string()),
    trigger: messengerHandoverSchema,
    reason: z.string(),
  }),
  z.object({ kind: z.literal('private'), id: z.string(), keywords: z.array(z.string()), reply: z.string() }),
  z.object({
    kind: z.literal('answer'),
    id: z.string(),
    keywords: z.array(z.string()),
    answer: messengerAnswerSchema,
    reply: z.string(),
  }),
]);

export type MessengerSettings = z.infer<typeof messengerSettingsSchema>;
export type MessengerPage = z.infer<typeof messengerPageSchema>;
export type MessengerWaiting = z.infer<typeof messengerWaitingSchema>;
export type MessengerConversation = z.infer<typeof messengerConversationSchema>;
export type MessengerActivity = z.infer<typeof messengerActivitySchema>;
export type MessengerTestRule = z.infer<typeof messengerTestRuleSchema>;
