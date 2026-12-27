'use client';

import { startTransition, useActionState } from 'react';

import { setPassword } from '@/actions/password';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Button } from '@/components/ui/button';
import { useZodForm } from '@/hooks/use-zod-form';
import { MIN_PASSWORD_LENGTH } from '@/types/account';
import { newPasswordSchema } from '@/types/auth';

import CustomPasswordLinkProblem from './custom-password-link-problem';

type CustomSetPasswordFormProps = {
  token: string;
};

const CustomSetPasswordForm = ({ token }: CustomSetPasswordFormProps) => {
  const [result, setPasswordAction, isPending] = useActionState(setPassword, null);
  const { errors, getInputProps, handleSubmit } = useZodForm(newPasswordSchema, { password: '' });
  const failure = isPending ? null : result;

  if (failure?.fieldErrors?.token) return <CustomPasswordLinkProblem problem="ended" />;

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    formData.set('token', token);
    startTransition(() => setPasswordAction(formData));
  };

  return (
    <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <CustomField
        id="password"
        label="New password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={errors.password ?? failure?.fieldErrors?.password}
      >
        <CustomPasswordInput {...getInputProps('password')} autoComplete="new-password" />
      </CustomField>
      {failure && <CustomFormMessage message={failure.error} />}
      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? 'Saving…' : 'Save password'}
      </Button>
    </form>
  );
};

export default CustomSetPasswordForm;
