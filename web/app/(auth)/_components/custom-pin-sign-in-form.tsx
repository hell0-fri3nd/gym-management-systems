'use client';

import { startTransition, useActionState } from 'react';
import Link from 'next/link';

import { continueWithPin } from '@/actions/auth';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPinInput from '@/components/custom/custom-pin-input';
import { Button } from '@/components/ui/button';
import { useZodForm } from '@/hooks/use-zod-form';
import { createSignInHref, SIGN_IN_PATH } from '@/lib/sign-in-paths';
import { pinSignInSchema } from '@/types/account';

type CustomPinSignInFormProps = {
  returnPath: string;
};

const CustomPinSignInForm = ({ returnPath }: CustomPinSignInFormProps) => {
  const [failure, pinAction, isPending] = useActionState(continueWithPin, null);
  const { values, errors, setValue, reset, handleSubmit } = useZodForm(pinSignInSchema, { pin: '' });

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    startTransition(() => pinAction(formData));
    reset();
  };

  return (
    <form noValidate action={pinAction} onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <input type="hidden" name="next" value={returnPath} />
      <CustomField id="pin" label="PIN" error={errors.pin}>
        <CustomPinInput name="pin" value={values.pin} onValueChange={(pin) => setValue('pin', pin)} />
      </CustomField>
      {failure && !isPending && <CustomFormMessage message={failure.fieldErrors?.pin ?? failure.error} />}
      <Button type="submit" disabled={isPending} className="mt-4 w-full">
        {isPending ? 'Checking…' : 'Continue'}
      </Button>
      <Link
        href={createSignInHref(SIGN_IN_PATH, { next: returnPath })}
        prefetch={false}
        className="mx-auto flex min-h-11 items-center text-sm underline underline-offset-4"
      >
        Use email and password instead
      </Link>
    </form>
  );
};

export default CustomPinSignInForm;
