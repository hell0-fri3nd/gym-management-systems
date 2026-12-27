'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { pinSignInSchema } from '@/types/account';

import { useZodForm } from '@/hooks/use-zod-form';
import CustomPinInput from '@/components/custom/custom-pin-input';

const CustomPinSignInForm = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { values, errors, setValue, handleSubmit } = useZodForm(pinSignInSchema, { pin: '' });

  const handleValid = () => startTransition(() => router.push('/dashboard'));

  return (
    <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
      <CustomField id="pin" label="PIN" error={errors.pin}>
        <CustomPinInput name="pin" value={values.pin} onValueChange={(pin) => setValue('pin', pin)} />
      </CustomField>
      <Button type="submit" disabled={isPending} className="mt-4 w-full">
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
      <Link href="/sign-in" className="mx-auto flex min-h-11 items-center text-sm underline underline-offset-4">
        Use email and password instead
      </Link>
    </form>
  );
};

export default CustomPinSignInForm;
