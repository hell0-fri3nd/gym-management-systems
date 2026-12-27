'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { saveProfile } from '@/actions/account';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import { type ProfileInput, profileInputSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

type CustomProfileFormProps = {
  savedValues: ProfileInput;
  roleLabel: string;
};

const CustomProfileForm = ({ savedValues, roleLabel }: CustomProfileFormProps) => {
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();
  const { errors, getInputProps, handleSubmit } = useZodForm(profileInputSchema, savedValues);
  const serverErrors = failure?.fieldErrors;

  const save = (input: unknown) => {
    setFailure(null);
    startSaving(async () => {
      const result = await saveProfile(input);

      setFailure(result);
      if (!result) toast.success('Profile saved');
    });
  };

  const handleAction = (formData: FormData) => save(Object.fromEntries(formData));

  return (
    <CustomSection title="Profile">
      <form noValidate action={handleAction} onSubmit={handleSubmit(save)} className="flex flex-col gap-6">
        <CustomField id="profile-name" label="Full name" error={errors.name ?? serverErrors?.name}>
          <Input {...getInputProps('name')} autoComplete="name" />
        </CustomField>
        <CustomField
          id="profile-contact"
          label="Contact number"
          error={errors.contact_number ?? serverErrors?.contact_number}
        >
          <Input {...getInputProps('contact_number')} type="tel" autoComplete="tel" />
        </CustomField>
        <CustomField id="profile-email" label="Email" error={errors.email ?? serverErrors?.email}>
          <Input {...getInputProps('email')} type="email" autoComplete="email" />
        </CustomField>
        <dl className="flex flex-col gap-1.5 text-sm">
          <dt className="font-medium">Role</dt>
          <dd>{roleLabel}</dd>
          <dd className="text-xs text-muted-foreground">Only an Admin can change your role.</dd>
        </dl>
        {failure && <CustomFormMessage message={failure.error} />}
        <Button type="submit" disabled={isSaving} className="w-full md:w-fit">
          {isSaving ? 'Saving…' : 'Save profile'}
        </Button>
      </form>
    </CustomSection>
  );
};

export default CustomProfileForm;
