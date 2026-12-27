import { test as base } from '@playwright/test';

import { createTestPerson } from '../../e2e/support/people';
import { expectStatus, read, send } from '../support/client';

import { type CreatedAccount, createdAccountSchema } from './schemas';

type IdentityFixtures = {
  createAccount: (extra?: Record<string, unknown>) => Promise<CreatedAccount>;
};

export const test = base.extend<IdentityFixtures>({
  createAccount: async ({}, provide) => {
    const ids: string[] = [];

    await provide(async (extra = {}) => {
      const { name, email, contactNumber } = createTestPerson('Account');
      const data = { name, email, contact_number: contactNumber, roles: ['staff'], ...extra };
      const account = await read('admin', 'POST', '/users', createdAccountSchema, { status: 201, data });

      ids.push(account.id);

      return account;
    });

    for (const id of ids) {
      expectStatus(await send('admin', 'PATCH', `/users/${id}`, { data: { is_active: false } }), 200);
    }
  },
});
