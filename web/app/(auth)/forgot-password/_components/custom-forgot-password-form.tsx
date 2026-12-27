'use client';

import { startTransition, useActionState } from 'react';
import Link from 'next/link';

import { requestPasswordLink } from '@/actions/password';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import { SIGN_IN_PATH } from '@/lib/sign-in-paths';
import { passwordLinkRequestSchema } from '@/types/auth';

import CustomPasswordLinkRequested from './custom-password-link-requested';

const CustomForgotPasswordForm = () => {
  const [result, requestAction, isPending] = useActionState(requestPasswordLink, null);
  const { errors, getInputProps, handleSubmit } = useZodForm(passwordLinkRequestSchema, { identifier: '' });

  if (result?.ok) return <CustomPasswordLinkRequested />;

  const failure = isPending ? null : result;

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    startTransition(() => requestAction(formData));
  };

  return (
    <form noValidate action={requestAction} onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <CustomField
        id="identifier"
        label="Email or contact number"
        error={errors.identifier ?? failure?.fieldErrors?.identifier}
      >
        <Input {...getInputProps('identifier')} type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} />
      </CustomField>
      {failure && <CustomFormMessage message={failure.error} />}
      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? 'Sending…' : 'Send link'}
      </Button>
      <Link
        href={SIGN_IN_PATH}
        prefetch={false}
        className="mx-auto flex min-h-11 items-center text-sm underline underline-offset-4"
      >
        Back to sign in
      </Link>
    </form>
  );
};

export default CustomForgotPasswordForm;
