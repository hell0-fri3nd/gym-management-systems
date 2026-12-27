'use client';

import { startTransition, useActionState } from 'react';
import { toast } from 'sonner';

import { signIn } from '@/actions/auth';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import { signInSchema } from '@/types/account';

type CustomSignInFormProps = {
  returnPath: string;
};

const CustomSignInForm = ({ returnPath }: CustomSignInFormProps) => {
  const [failure, signInAction, isPending] = useActionState(signIn, null);
  const { errors, getInputProps, handleSubmit } = useZodForm(signInSchema, { identifier: '', password: '' });
  const serverErrors = isPending ? undefined : failure?.fieldErrors;

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    startTransition(() => signInAction(formData));
  };

  const handleForgotPassword = () =>
    toast.info('Ask the front desk to reset your password', {
      description: 'Resetting it here is not ready yet.',
    });

  return (
    <form noValidate action={signInAction} onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <input type="hidden" name="next" value={returnPath} />
      <CustomField
        id="identifier"
        label="Email or contact number"
        error={errors.identifier ?? serverErrors?.identifier}
      >
        <Input {...getInputProps('identifier')} type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} />
      </CustomField>
      <CustomField
        id="password"
        label="Password"
        error={errors.password ?? serverErrors?.password}
        action={
          <button
            type="button"
            onClick={handleForgotPassword}
            className="min-h-6 rounded-sm text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Forgot password?
          </button>
        }
      >
        <CustomPasswordInput {...getInputProps('password')} autoComplete="current-password" />
      </CustomField>
      {failure && !isPending && <CustomFormMessage message={failure.error} />}
      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
};

export default CustomSignInForm;
