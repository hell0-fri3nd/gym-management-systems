import { z } from 'zod';

import { createPageSchema } from '../support/contract';

export const CONVERSATION_STATUSES = ['bot', 'waiting_for_staff', 'staff_replied'] as const;

export const connectionSchema = z.strictObject({
  page_id: z.string().regex(/^\d+$/),
  page_name: z.string().min(1),
  is_connected: z.boolean(),
  is_enabled: z.boolean(),
  can_answer_opening_hours: z.boolean(),
  can_answer_prices: z.boolean(),
  can_answer_how_busy: z.boolean(),
  can_answer_coaching_times: z.boolean(),
  can_answer_sign_up: z.boolean(),
  is_handover_on_request: z.boolean(),
  is_handover_on_doubt: z.boolean(),
  is_handover_on_sensitive: z.boolean(),
  answer_schedule: z.literal('always'),
  first_message: z.string().regex(/auto/i),
  last_tested_at: z.iso.datetime().nullable(),
});

export const assistantAnswerSchema = z.strictObject({
  first_message: z.string().regex(/auto/i),
  reply: z.string().startsWith('Automatic reply: '),
  is_handed_to_staff: z.boolean(),
});

export const conversationPageSchema = createPageSchema(
  z.strictObject({
    id: z.uuid(),
    first_name: z.string().min(1),
    topic: z.string().nullable(),
    status: z.enum(CONVERSATION_STATUSES),
    last_message_at: z.iso.datetime(),
  }),
);

export const receiptSchema = z.strictObject({ is_received: z.literal(true) });

export type Connection = z.infer<typeof connectionSchema>;
