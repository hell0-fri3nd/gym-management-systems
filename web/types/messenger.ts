import { z } from 'zod';

import { requiredTextSchema } from '@/lib/validation';
import { createPageSchema } from '@/types/page';

const MAX_FIRST_MESSAGE_LENGTH = 1000;

export const messengerTopicSchema = z.enum(['opening_hours', 'prices', 'how_busy', 'coaching_times', 'sign_up']);
export const messengerScheduleSchema = z.enum(['always']);

const answersSchema = z.object({
  can_answer_opening_hours: z.boolean(),
  can_answer_prices: z.boolean(),
  can_answer_how_busy: z.boolean(),
  can_answer_coaching_times: z.boolean(),
  can_answer_sign_up: z.boolean(),
});

const handoverSchema = z.object({
  is_handover_on_request: z.boolean(),
  is_handover_on_doubt: z.boolean(),
  is_handover_on_sensitive: z.boolean(),
  answer_schedule: messengerScheduleSchema,
  first_message: z.string(),
});

export const messengerConnectionSchema = z.object({
  page_id: z.string(),
  page_name: z.string(),
  is_connected: z.boolean(),
  is_enabled: z.boolean(),
  ...answersSchema.shape,
  ...handoverSchema.shape,
  last_tested_at: z.iso.datetime({ offset: true }).nullable(),
});

export const messengerConnectFormSchema = z.object({
  page_id: z
    .string()
    .trim()
    .regex(/^\d{1,64}$/, 'Enter the Page ID. It has numbers only.'),
  page_name: requiredTextSchema('Enter the name of the Page.').max(200, 'Use 200 characters or fewer.'),
  token_reference: z
    .string()
    .trim()
    .max(200, 'Use 200 characters or fewer.')
    .regex(
      /^[a-z0-9][a-z0-9/_.:-]{2,}$/,
      'Enter where the token is kept, in small letters, like gym/messenger-token. Never the token itself.',
    ),
});

export const messengerAnswersFormSchema = answersSchema.refine((answers) => Object.values(answers).some(Boolean), {
  path: ['answers'],
  error: 'Pick at least one thing the bot can answer.',
});

export const messengerHandoverFormSchema = handoverSchema.extend({
  first_message: requiredTextSchema('Enter a first message.')
    .max(MAX_FIRST_MESSAGE_LENGTH, `Use ${MAX_FIRST_MESSAGE_LENGTH} characters or fewer.`)
    .regex(
      /\bauto(mat|[\s-]?repl)/i,
      'Say it is an auto-reply, so people know they are not talking to a person.',
    ),
});

export const messengerDisconnectFormSchema = z.object({
  password: z.string().min(1, 'Enter your password.'),
});

export const messengerTestSchema = z.object({
  first_message: z.string(),
  reply: z.string(),
  is_handed_to_staff: z.boolean(),
});

export const messengerConversationSchema = z.object({
  id: z.uuid(),
  first_name: z.string(),
  topic: z.string().nullable(),
  status: z.enum(['bot', 'waiting_for_staff', 'staff_replied']),
  last_message_at: z.iso.datetime({ offset: true }),
});

export const messengerConversationPageSchema = createPageSchema(messengerConversationSchema);

export type MessengerTopic = z.infer<typeof messengerTopicSchema>;
export type MessengerSchedule = z.infer<typeof messengerScheduleSchema>;
export type MessengerAnswers = z.infer<typeof answersSchema>;
export type MessengerHandover = z.infer<typeof handoverSchema>;
export type MessengerConnection = z.infer<typeof messengerConnectionSchema>;
export type MessengerConnectForm = z.infer<typeof messengerConnectFormSchema>;
export type MessengerTest = z.infer<typeof messengerTestSchema>;
export type MessengerTestResult = Pick<MessengerTest, 'reply' | 'is_handed_to_staff'>;
export type MessengerConversation = z.infer<typeof messengerConversationSchema>;
export type MessengerConversationPage = z.infer<typeof messengerConversationPageSchema>;
