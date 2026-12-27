'use client';

import { type ReactNode, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import type { AccountInput, StaffAccount } from '@/types/account';

import CustomAccountDialog from './custom-account-dialog';
import CustomAccountTable from './custom-account-table';

type CustomStaffAccountsProps = {
  title: string;
  description: string;
  accounts: StaffAccount[];
  children: ReactNode;
};

const CustomStaffAccounts = ({ title, description, accounts: initialAccounts, children }: CustomStaffAccountsProps) => {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [editedAccount, setEditedAccount] = useState<StaffAccount>();
  const [isOpen, setIsOpen] = useState(false);

  const updateAccount = (id: string, changes: Partial<StaffAccount>) =>
    setAccounts((current) => current.map((account) => (account.id === id ? { ...account, ...changes } : account)));

  const handleOpen = (account?: StaffAccount) => {
    setEditedAccount(account);
    setIsOpen(true);
  };

  const handleSave = (input: AccountInput) => {
    setIsOpen(false);

    if (editedAccount) {
      updateAccount(editedAccount.id, { ...input, has_pin: input.role === 'staff' && editedAccount.has_pin });
      toast.success(`${input.full_name}'s account saved`);
      return;
    }

    setAccounts([
      ...accounts,
      { ...input, id: crypto.randomUUID(), has_pin: false, last_seen_label: 'Not yet', is_active: true, is_self: false },
    ]);
    toast.success(`Account created for ${input.full_name}`, {
      description: 'The text with a link to set a password is on its way.',
    });
  };

  const handleToggleActive = (account: StaffAccount) => {
    setIsOpen(false);
    updateAccount(account.id, { is_active: !account.is_active });
    toast.success(`${account.full_name}'s account turned ${account.is_active ? 'off' : 'on'}`, {
      duration: Infinity,
      action: { label: 'Undo', onClick: () => updateAccount(account.id, { is_active: account.is_active }) },
    });
  };

  return (
    <>
      <CustomPageHeader
        title={title}
        description={description}
        actions={
          <Button className="w-full md:w-fit" onClick={() => handleOpen()}>
            <UserPlus aria-hidden="true" />
            Add account
          </Button>
        }
      />
      {children}
      <section aria-label="Accounts" className="flex min-w-0 flex-col gap-4">
        <CustomAccountTable accounts={accounts} onEdit={handleOpen} />
        <p className="text-xs text-muted-foreground">
          Accounts are turned off, never deleted, so the activity log still shows who did what. Only an Admin can change a
          role.
        </p>
      </section>
      <CustomAccountDialog
        account={editedAccount}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onSave={handleSave}
        onToggleActive={handleToggleActive}
      />
    </>
  );
};

export default CustomStaffAccounts;
