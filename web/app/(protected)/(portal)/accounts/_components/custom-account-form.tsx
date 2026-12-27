'use client';

import { type ReactNode, useState, useTransition } from 'react';
import type { z } from 'zod';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import { formatPhone } from '@/lib/format';
import {
  accountDetailsSchema,
  accountRolesSchema,
  STAFF_ROLES,
  type StaffAccount,
  type StaffRole,
} from '@/types/account';
import type { ActionFailure } from '@/types/action';

import { saveAccount } from '../_lib/save-account';
import CustomRoleOptions from './custom-role-options';

type CustomAccountFormProps = {
  account?: StaffAccount;
  onClose: () => void;
  children?: ReactNode;
};

const CustomAccountForm = ({ account, onClose, children }: CustomAccountFormProps) => {
  const [roles, setRoles] = useState<StaffRole[]>(
    account ? STAFF_ROLES.filter((role) => account.roles.includes(role)) : ['staff'],
  );
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();
  const { values, errors, getInputProps, handleSubmit } = useZodForm(accountDetailsSchema, {
    name: account?.name ?? '',
    contact_number: formatPhone(account?.contact_number ?? ''),
    email: account?.email ?? '',
  });
  const checkedRoles = accountRolesSchema.safeParse(roles);
  const rolesError = checkedRoles.success ? undefined : checkedRoles.error.issues.at(0)?.message;
  const serverErrors = failure?.fieldErrors;
  const firstName = values.name.trim().split(/\s+/).at(0) || 'This person';

  const handleValid = (details: z.infer<typeof accountDetailsSchema>) => {
    if (!checkedRoles.success) return;

    setFailure(null);
    startSaving(async () => {
      const result = await saveAccount(account?.id, { ...details, roles: checkedRoles.data });

      setFailure(result);
      if (!result) onClose();
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit(handleValid)} className="flex min-w-0 flex-col gap-6">
      <CustomField id="account-name" label="Full name" error={errors.name ?? serverErrors?.name}>
        <Input {...getInputProps('name')} autoComplete="off" />
      </CustomField>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4">
        <CustomField
          id="account-contact"
          label="Contact number"
          error={errors.contact_number ?? serverErrors?.contact_number}
        >
          <Input {...getInputProps('contact_number')} type="tel" autoComplete="off" />
        </CustomField>
        <CustomField id="account-email" label="Email (optional)" error={errors.email ?? serverErrors?.email}>
          <Input {...getInputProps('email')} type="email" autoComplete="off" />
        </CustomField>
      </div>
      <CustomRoleOptions
        roles={roles}
        lockedRole={account?.is_self ? 'admin' : undefined}
        note={account?.roles.includes('member') ? 'This person is also a member, and stays one.' : undefined}
        error={rolesError ?? serverErrors?.roles}
        onChange={setRoles}
      />
      {children}
      {!account && (
        <DialogDescription className="rounded-lg bg-muted p-4 text-foreground">
          We text {firstName} a link to set their own password. You never see it. The link works once and ends after 24
          hours.
        </DialogDescription>
      )}
      {failure && <CustomFormMessage message={failure.error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : account ? 'Save changes' : 'Create account'}
        </Button>
      </div>
    </form>
  );
};

export default CustomAccountForm;
