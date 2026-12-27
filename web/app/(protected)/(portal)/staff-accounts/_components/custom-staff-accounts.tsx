'use client';

import { type ReactNode, useState } from 'react';
import { SearchX, UserPlus } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import type { StaffAccount } from '@/types/account';

import CustomAccountDialog from './custom-account-dialog';
import CustomAccountTable from './custom-account-table';

type CustomStaffAccountsProps = {
  title: string;
  description: string;
  accounts: StaffAccount[];
  pager: ReactNode;
  children: ReactNode;
};

const CustomStaffAccounts = ({ title, description, accounts, pager, children }: CustomStaffAccountsProps) => {
  const [editedAccount, setEditedAccount] = useState<StaffAccount>();
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = (account?: StaffAccount) => {
    setEditedAccount(account);
    setIsOpen(true);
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
        {accounts.length === 0 ? (
          <CustomEmptyState icon={SearchX} title="No accounts match" hint="Try another name or contact number." />
        ) : (
          <CustomAccountTable accounts={accounts} onEdit={handleOpen} />
        )}
        {pager}
        <p className="text-xs text-muted-foreground">
          Accounts are turned off, never deleted, so the activity log still shows who did what. Only an Admin can change a
          role.
        </p>
      </section>
      <CustomAccountDialog account={editedAccount} isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

export default CustomStaffAccounts;
