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
import { requiredTextSchema } from '@/lib/validation';

type CustomMessengerDisconnectProps = {
  pageName: string;
  onDisconnect: () => void;
};

const passwordSchema = requiredTextSchema('Enter your password.');

const CustomMessengerDisconnect = ({ pageName, onDisconnect }: CustomMessengerDisconnectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();

  const handleOpenChange = (next: boolean) => {
    setError(undefined);
    setIsOpen(next);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = passwordSchema.safeParse(new FormData(event.currentTarget).get('password'));

    if (!password.success) {
      setError(password.error.issues[0]?.message);
      return;
    }

    setIsOpen(false);
    onDisconnect();
  };

  return (
    <div className="flex flex-col items-start gap-2 border-t pt-6 md:flex-row md:items-center md:justify-between">
      <p className="text-sm text-muted-foreground">Disconnecting stops the bot right away.</p>
      <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" className="text-destructive hover:text-destructive">
            Disconnect Page
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-[calc(100%-2rem)]! grid-cols-1 gap-4 p-6 sm:max-w-md!">
          <AlertDialogTitle className="text-lg font-semibold">Disconnect {pageName}&apos;s Page?</AlertDialogTitle>
          <AlertDialogDescription>
            The bot stops answering right away. Conversations stay in the Facebook Page inbox. Your settings here are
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
                onChange={() => setError(undefined)}
              />
              <p
                id="messenger-password-message"
                className={cn('text-xs text-muted-foreground', error && 'text-destructive')}
              >
                {error ?? 'Disconnecting asks for your password again.'}
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialogCancel variant="secondary">Cancel</AlertDialogCancel>
              <Button type="submit" variant="destructive">
                Disconnect
              </Button>
            </div>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomMessengerDisconnect;
