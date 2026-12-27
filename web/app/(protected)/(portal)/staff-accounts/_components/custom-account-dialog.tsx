'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { AccountInput, StaffAccount } from '@/types/account';

import CustomAccountForm from './custom-account-form';

type CustomAccountDialogProps = {
  account?: StaffAccount;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (input: AccountInput) => void;
  onToggleActive: (account: StaffAccount) => void;
};

const CustomAccountDialog = ({ account, isOpen, onOpenChange, onSave, onToggleActive }: CustomAccountDialogProps) => (
  <Dialog open={isOpen} onOpenChange={onOpenChange}>
    <DialogContent
      showCloseButton={false}
      className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-lg"
    >
      <DialogTitle className="text-lg font-semibold">
        {account ? `Edit ${account.full_name}` : 'Add a staff or coach account'}
      </DialogTitle>
      <CustomAccountForm account={account} onSave={onSave} onCancel={() => onOpenChange(false)}>
        {account && (
          <div className="flex flex-col items-start gap-3 rounded-lg bg-muted p-4 md:flex-row md:items-center md:justify-between">
            <DialogDescription className="text-foreground">
              {account.is_self && "You can't turn off your own account."}
              {!account.is_self && account.is_active && 'Turning off the account stops this person from signing in.'}
              {!account.is_self && !account.is_active && 'This account is off. Turn it on to let this person sign in.'}
            </DialogDescription>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={account.is_self}
              onClick={() => onToggleActive(account)}
            >
              {account.is_active ? 'Turn off account' : 'Turn on account'}
            </Button>
          </div>
        )}
      </CustomAccountForm>
    </DialogContent>
  </Dialog>
);

export default CustomAccountDialog;
