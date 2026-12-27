import 'server-only';

import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { NotFoundError } from '@/lib/errors';
import { toQueryString } from '@/lib/query';
import {
  type MessengerConnectForm,
  type MessengerConnection,
  messengerConnectionSchema,
  type MessengerConversation,
  type MessengerConversationPage,
  messengerConversationPageSchema,
  type MessengerTest,
  messengerTestSchema,
  type MessengerTopic,
} from '@/types/messenger';

const CONNECTION_PATH = '/messenger/connection';

type ConversationFilters = {
  day?: string;
  status?: MessengerConversation['status'];
  sort?: 'last_message_at' | '-last_message_at';
  size?: number;
};

type ConnectionChange = Partial<Omit<MessengerConnection, 'page_id' | 'page_name' | 'is_connected' | 'last_tested_at'>>;

const nullWhenNotFound = (error: unknown) => {
  if (error instanceof NotFoundError) return null;
  throw error;
};

export const messengerData = {
  getConnection: (): Promise<MessengerConnection | null> =>
    apiFetch(CONNECTION_PATH, { schema: messengerConnectionSchema }).catch(nullWhenNotFound),

  connect: (page: MessengerConnectForm): Promise<MessengerConnection> =>
    apiFetch(CONNECTION_PATH, { method: 'POST', body: page, schema: messengerConnectionSchema }),

  update: (change: ConnectionChange): Promise<MessengerConnection> =>
    apiFetch(CONNECTION_PATH, { method: 'PATCH', body: change, schema: messengerConnectionSchema }),

  disconnect: (password: string): Promise<undefined> =>
    apiFetch(CONNECTION_PATH, { method: 'DELETE', body: { password }, schema: z.undefined() }),

  test: (topic: MessengerTopic): Promise<MessengerTest> =>
    apiFetch(`${CONNECTION_PATH}/test`, { method: 'POST', body: { topic }, schema: messengerTestSchema }),

  listConversations: (filters: ConversationFilters): Promise<MessengerConversationPage> =>
    apiFetch(`/messenger/conversations${toQueryString(filters)}`, { schema: messengerConversationPageSchema }),
};
