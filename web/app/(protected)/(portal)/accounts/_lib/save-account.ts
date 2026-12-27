import { toast } from 'sonner';

import { createAccount, updateAccount } from '@/actions/staff-account';
import type { AccountInput } from '@/types/account';
import type { ActionFailure } from '@/types/action';

const create = async (input: AccountInput): Promise<ActionFailure | null> => {
  const result = await createAccount(input);

  if (!result.ok) return result;

  if (result.data.is_password_link_sent) {
    toast.success(`Account created for ${input.name}`, {
      description: 'The text with a link to set a password was sent.',
    });
    return null;
  }

  toast.warning(`Account created for ${input.name}, but the text was not sent`, {
    description: 'They have no link to set a password, so they can’t sign in yet.',
    duration: Infinity,
  });
  return null;
};

const update = async (id: string, input: AccountInput): Promise<ActionFailure | null> => {
  const failure = await updateAccount({ id, ...input });

  if (!failure) toast.success(`${input.name}'s account saved`);

  return failure;
};

export const saveAccount = (id: string | undefined, input: AccountInput): Promise<ActionFailure | null> =>
  id ? update(id, input) : create(input);
