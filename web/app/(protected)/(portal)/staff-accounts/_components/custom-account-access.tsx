'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { resetPin, setAccountActive } from '@/actions/staff-account';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import type { StaffAccount } from '@/types/account';

type CustomAccountAccessProps = {
  account: StaffAccount;
  onClose: () => void;
};

const describeAccess = (account: StaffAccount) => {
  if (account.is_self) return "You can't turn off your own account.";
  if (account.is_active) return 'Turning off the account stops this person from signing in.';

  return 'This account is off. Turn it on to let this person sign in.';
};

const undo = async ({ id, name, is_active }: StaffAccount) => {
  const failure = await setAccountActive({ id, is_active });

  if (failure) {
    toast.error(`Couldn't change ${name}'s account`, { description: failure.error, duration: Infinity });
    return;
  }

  toast.success(`${name}'s account turned ${is_active ? 'on' : 'off'}`);
};

const CustomAccountAccess = ({ account, onClose }: CustomAccountAccessProps) => {
  const [error, setError] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  const handleToggle = () =>
    startSaving(async () => {
      const failure = await setAccountActive({ id: account.id, is_active: !account.is_active });

      setError(failure?.error);
      if (failure) return;

      onClose();
      toast.success(`${account.name}'s account turned ${account.is_active ? 'off' : 'on'}`, {
        duration: Infinity,
        action: { label: 'Undo', onClick: () => undo(account) },
      });
    });

  const handleResetPin = () =>
    startSaving(async () => {
      const failure = await resetPin(account.id);

      setError(failure?.error);
      if (failure) return;

      onClose();
      toast.success(`${account.name}'s PIN was reset`, { description: 'They choose a new one the next time they sign in.' });
    });

  return (
    <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
      <DialogDescription className="text-foreground">{describeAccess(account)}</DialogDescription>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={account.is_self || isSaving} onClick={handleToggle}>
          {account.is_active ? 'Turn off account' : 'Turn on account'}
        </Button>
        {account.has_pin && !account.is_self && (
          <Button type="button" variant="outline" size="sm" disabled={isSaving} onClick={handleResetPin}>
            Reset PIN
          </Button>
        )}
      </div>
      {error && <CustomFormMessage message={error} />}
    </div>
  );
};

export default CustomAccountAccess;
