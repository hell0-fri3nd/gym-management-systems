'use client';

import { toast } from 'sonner';

import CustomField from '@/components/custom/custom-field';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MIN_PASSWORD_LENGTH, passwordChangeSchema } from '@/types/account';

import { useZodForm } from '@/hooks/use-zod-form';

const CustomPasswordForm = () => {
  const { errors, getInputProps, handleSubmit, reset } = useZodForm(passwordChangeSchema, {
    current_password: '',
    new_password: '',
  });

  const handleValid = () => {
    reset();
    toast.success('Password changed');
  };

  return (
    <CustomSection title="Password">
      <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
        <CustomField id="current-password" label="Current password" error={errors.current_password}>
          <Input {...getInputProps('current_password')} type="password" autoComplete="current-password" />
        </CustomField>
        <CustomField
          id="new-password"
          label="New password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={errors.new_password}
        >
          <Input {...getInputProps('new_password')} type="password" autoComplete="new-password" />
        </CustomField>
        <Button type="submit" variant="secondary" className="w-full md:w-fit">
          Change password
        </Button>
      </form>
    </CustomSection>
  );
};

export default CustomPasswordForm;
