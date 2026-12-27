'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { changePassword } from '@/actions/account';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import { MIN_PASSWORD_LENGTH, passwordChangeSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

const CustomPasswordForm = () => {
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();
  const { errors, getInputProps, handleSubmit, reset } = useZodForm(passwordChangeSchema, {
    current_password: '',
    new_password: '',
  });
  const serverErrors = failure?.fieldErrors;

  const save = (input: unknown) => {
    setFailure(null);
    startSaving(async () => {
      const result = await changePassword(input);

      setFailure(result);
      if (result) return;

      reset();
      toast.success('Password changed', { description: 'Every other device was signed out.' });
    });
  };

  const handleAction = (formData: FormData) => save(Object.fromEntries(formData));

  return (
    <CustomSection title="Password" description="Changing it signs you out on every other device.">
      <form noValidate action={handleAction} onSubmit={handleSubmit(save)} className="flex flex-col gap-6">
        <CustomField
          id="current-password"
          label="Current password"
          error={errors.current_password ?? serverErrors?.current_password}
        >
          <Input {...getInputProps('current_password')} type="password" autoComplete="current-password" />
        </CustomField>
        <CustomField
          id="new-password"
          label="New password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={errors.new_password ?? serverErrors?.new_password}
        >
          <Input {...getInputProps('new_password')} type="password" autoComplete="new-password" />
        </CustomField>
        {failure && <CustomFormMessage message={failure.error} />}
        <Button type="submit" variant="secondary" disabled={isSaving} className="w-full md:w-fit">
          {isSaving ? 'Saving…' : 'Change password'}
        </Button>
      </form>
    </CustomSection>
  );
};

export default CustomPasswordForm;
