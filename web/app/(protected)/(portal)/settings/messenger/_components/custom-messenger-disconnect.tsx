'use client';

import { type SubmitEvent, useState } from 'react';
import { Lock } from 'lucide-react';

import CustomPasswordInput from '@/components/custom/custom-password-input';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { ActionFailure } from '@/types/action';
import { messengerDisconnectFormSchema } from '@/types/messenger';

type CustomMessengerDisconnectProps = {
  pageName: string;
  failure: ActionFailure | null;
  isPending: boolean;
  onDisconnect: (password: string) => void;
  onClearFailure: () => void;
};

const CustomMessengerDisconnect = ({
  pageName,
  failure,
  isPending,
  onDisconnect,
  onClearFailure,
}: CustomMessengerDisconnectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formError, setFormError] = useState<string>();
  const error = formError ?? failure?.fieldErrors?.password ?? failure?.error;

  const clearErrors = () => {
    setFormError(undefined);
    onClearFailure();
  };

  const handleOpenChange = (next: boolean) => {
    if (isPending) return;

    clearErrors();
    setIsOpen(next);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = messengerDisconnectFormSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));

    if (!input.success) {
      setFormError(input.error.issues[0]?.message);
      return;
    }

    onDisconnect(input.data.password);
  };

  return (
    <div className="flex flex-col items-start gap-2 border-t pt-6 md:flex-row md:items-center md:justify-between">
      <p className="text-sm text-muted-foreground">Disconnecting turns off the bot right away.</p>
      <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" className="text-destructive hover:text-destructive">
            Disconnect Page
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-[calc(100%-2rem)]! grid-cols-1 gap-4 p-6 sm:max-w-md!">
          <AlertDialogTitle className="text-lg font-semibold">Disconnect {pageName}&apos;s Page?</AlertDialogTitle>
          <AlertDialogDescription>
            The bot turns off right away. Conversations stay in the Facebook Page inbox. Your settings here are
            kept if you connect again.
          </AlertDialogDescription>
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="messenger-password">
                <Lock aria-hidden="true" className="size-4" />
                Your password
              </Label>
              <CustomPasswordInput
                id="messenger-password"
                name="password"
                autoComplete="current-password"
                aria-invalid={error ? true : undefined}
                aria-describedby="messenger-password-message"
                onChange={clearErrors}
              />
              <p
                id="messenger-password-message"
                className={cn('text-xs text-muted-foreground', error && 'text-destructive')}
              >
                {error ?? 'Disconnecting asks for your password again.'}
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialogCancel variant="secondary" disabled={isPending}>Cancel</AlertDialogCancel>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending ? 'Disconnecting…' : 'Disconnect'}
              </Button>
            </div>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomMessengerDisconnect;
