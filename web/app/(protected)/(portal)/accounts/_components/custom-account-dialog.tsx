'use client';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { StaffAccount } from '@/types/account';

import CustomAccountAccess from './custom-account-access';
import CustomAccountForm from './custom-account-form';

type CustomAccountDialogProps = {
  account?: StaffAccount;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const CustomAccountDialog = ({ account, isOpen, onOpenChange }: CustomAccountDialogProps) => {
  const handleClose = () => onOpenChange(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-6 sm:max-w-lg"
      >
        <DialogTitle className="text-lg font-semibold">
          {account ? `Edit ${account.name}` : 'Add a staff or coach account'}
        </DialogTitle>
        <CustomAccountForm account={account} onClose={handleClose}>
          {account && <CustomAccountAccess account={account} onClose={handleClose} />}
        </CustomAccountForm>
      </DialogContent>
    </Dialog>
  );
};

export default CustomAccountDialog;
