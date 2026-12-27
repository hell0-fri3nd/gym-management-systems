'use client';

import { useActionState } from 'react';
import Link from 'next/link';

import { startQrScreen } from '@/actions/gym-qr';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';

const CustomQrStart = () => {
  const [failure, startAction, isPending] = useActionState(startQrScreen, null);

  return (
    <form action={startAction} className="mx-auto flex w-full max-w-sm flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Show the QR on this screen</h1>
        <p className="text-sm text-muted-foreground">
          The code changes every 2 minutes. This screen keeps showing it for 18 hours without asking for your PIN.
        </p>
      </div>
      {failure && !isPending && <CustomFormMessage message={failure.error} />}
      <div className="flex flex-col gap-3">
        <Button type="submit" disabled={isPending} className="min-h-11 w-full">
          {isPending ? 'Starting…' : 'Show the QR'}
        </Button>
        <Button variant="ghost" asChild className="min-h-11 w-full">
          <Link href="/check-in">Back to check-in</Link>
        </Button>
      </div>
    </form>
  );
};

export default CustomQrStart;
