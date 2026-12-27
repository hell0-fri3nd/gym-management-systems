'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import CustomField from '@/components/custom/custom-field';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { signInSchema } from '@/types/account';

import { useZodForm } from '@/hooks/use-zod-form';

const CustomSignInForm = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { errors, getInputProps, handleSubmit } = useZodForm(signInSchema, { identifier: '', password: '' });

  const handleValid = () => startTransition(() => router.push('/dashboard'));

  const handleForgotPassword = () =>
    toast.info('Ask the front desk to reset your password', {
      description: 'Resetting it here is not ready yet.',
    });

  return (
    <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <CustomField id="identifier" label="Email or contact number" error={errors.identifier}>
        <Input {...getInputProps('identifier')} type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} />
      </CustomField>
      <CustomField
        id="password"
        label="Password"
        error={errors.password}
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
      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
      <Link href="/sign-in/pin" className="mx-auto flex min-h-11 items-center text-sm underline underline-offset-4">
        Staff? Sign in with your PIN
      </Link>
    </form>
  );
};

export default CustomSignInForm;
