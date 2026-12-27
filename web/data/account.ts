import 'server-only';

import { apiFetch } from '@/data/api-client';
import { ACTIVITY_GROUP_ACTIONS } from '@/lib/activity-groups';
import { toQueryString } from '@/lib/query';
import {
  type Account,
  type AccountFilters,
  type AccountInput,
  type AccountPage,
  accountPageSchema,
  accountSchema,
  type ActivityFilters,
  type ActivityPage,
  activityPageSchema,
  type CreatedAccount,
  createdAccountSchema,
  STAFF_ROLES,
} from '@/types/account';
import { MAX_PAGE_SIZE } from '@/types/page';

export const ACCOUNT_PAGE_SIZE = 20;

const ROLE_QUERY = STAFF_ROLES.map((role) => `&role=${role}`).join('');

const listPage = (page: number, size: number, search = ''): Promise<AccountPage> =>
  apiFetch(`/users${toQueryString({ page, size, search })}${ROLE_QUERY}`, { schema: accountPageSchema });

const listRemaining = async ({ items, total }: AccountPage): Promise<AccountPage[]> => {
  const pageCount = Math.ceil(total / MAX_PAGE_SIZE);

  if (items.length === total) return [];

  return Promise.all(Array.from({ length: pageCount - 1 }, (_, index) => listPage(index + 2, MAX_PAGE_SIZE)));
};

const toBody = ({ email, ...input }: AccountInput) => ({ ...input, email: email || null });

export const accountData = {
  list: ({ q, page }: AccountFilters): Promise<AccountPage> => listPage(page, ACCOUNT_PAGE_SIZE, q),

  listAll: async (): Promise<Account[]> => {
    const first = await listPage(1, MAX_PAGE_SIZE);

    return [first, ...(await listRemaining(first))].flatMap(({ items }) => items);
  },

  create: (input: AccountInput): Promise<CreatedAccount> =>
    apiFetch('/users', { method: 'POST', body: toBody(input), schema: createdAccountSchema }),

  update: (id: string, input: AccountInput): Promise<Account> =>
    apiFetch(`/users/${id}`, { method: 'PATCH', body: toBody(input), schema: accountSchema }),

  setActive: (id: string, isActive: boolean): Promise<Account> =>
    apiFetch(`/users/${id}`, { method: 'PATCH', body: { is_active: isActive }, schema: accountSchema }),

  resetPin: (id: string): Promise<Account> =>
    apiFetch(`/users/${id}/reset-pin`, { method: 'POST', schema: accountSchema }),

  listActivity: ({ type, actor, outcome, from, to, page }: ActivityFilters): Promise<ActivityPage> => {
    const query = toQueryString({
      page,
      size: ACCOUNT_PAGE_SIZE,
      actor_id: actor === 'all' ? null : actor,
      outcome: outcome === 'all' ? null : outcome,
      from_day: from,
      to_day: to,
    });
    const actions = ACTIVITY_GROUP_ACTIONS[type].map((action) => `&action=${action}`).join('');

    return apiFetch(`/audit-events${query}${actions}`, { schema: activityPageSchema });
  },
};
