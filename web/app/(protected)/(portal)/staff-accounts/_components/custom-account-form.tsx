'use client';

import type { ReactNode } from 'react';

import CustomChoiceCard from '@/components/custom/custom-choice-card';
import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatPhone } from '@/lib/format';
import { type AccountInput, accountInputSchema, STAFF_ROLES, type StaffAccount } from '@/types/account';

import { ROLE_DETAILS } from '../_lib/roles';
import { useZodForm } from '@/hooks/use-zod-form';

type CustomAccountFormProps = {
  account?: StaffAccount;
  onSave: (input: AccountInput) => void;
  onCancel: () => void;
  children?: ReactNode;
};

const CustomAccountForm = ({ account, onSave, onCancel, children }: CustomAccountFormProps) => {
  const { values, errors, setValue, getInputProps, handleSubmit } = useZodForm(accountInputSchema, {
    full_name: account?.full_name ?? '',
    contact_number: formatPhone(account?.contact_number ?? ''),
    email: account?.email ?? '',
    role: account?.role ?? 'staff',
  });
  const firstName = values.full_name.trim().split(/\s+/).at(0) || 'This person';

  return (
    <form noValidate onSubmit={handleSubmit(onSave)} className="flex min-w-0 flex-col gap-6">
      <CustomField id="account-name" label="Full name" error={errors.full_name}>
        <Input {...getInputProps('full_name')} autoComplete="off" />
      </CustomField>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-4">
        <CustomField id="account-contact" label="Contact number" error={errors.contact_number}>
          <Input {...getInputProps('contact_number')} type="tel" autoComplete="off" />
        </CustomField>
        <CustomField id="account-email" label="Email (optional)" error={errors.email}>
          <Input {...getInputProps('email')} type="email" autoComplete="off" />
        </CustomField>
      </div>
      <div className="flex flex-col gap-2">
        <p id="account-role" className="text-sm leading-none font-medium">
          Role
        </p>
        <RadioGroup aria-labelledby="account-role" value={values.role} onValueChange={(role) => setValue('role', role)}>
          {STAFF_ROLES.map((role) => (
            <CustomChoiceCard
              key={role}
              id={`account-role-${role}`}
              value={role}
              title={ROLE_DETAILS[role].label}
              description={ROLE_DETAILS[role].description}
            />
          ))}
        </RadioGroup>
      </div>
      {children}
      {!account && (
        <DialogDescription className="rounded-lg bg-muted p-4 text-foreground">
          {firstName} gets a text with a link to set their own password. You never see it. The link works once and ends
          after 24 hours.
        </DialogDescription>
      )}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{account ? 'Save changes' : 'Create account'}</Button>
      </div>
    </form>
  );
};

export default CustomAccountForm;
