'use client';

import { useState } from 'react';
import { PackageX, Plus } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { CheckInMember, MemberSearch } from '@/types/check-in';
import type { Coach } from '@/types/coaching';
import type { Package } from '@/types/package';

import { usePayerSearch } from '../_lib/use-payer-search';
import CustomPayerSearch from './custom-payer-search';
import CustomPaymentRecordForm from './custom-payment-record-form';

type CustomPaymentRecordProps = {
  search: MemberSearch;
  packages: Package[];
  coaches: Coach[];
};

const CustomPaymentRecord = ({ search, packages, coaches }: CustomPaymentRecordProps) => {
  const { query, changeQuery, clear } = usePayerSearch();
  const [isOpen, setIsOpen] = useState(false);
  const [member, setMember] = useState<CheckInMember | null>(null);

  const changeOpen = (nextOpen: boolean) => {
    setIsOpen(nextOpen);
    if (nextOpen) return;

    setMember(null);
    clear();
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden="true" />
          Record payment
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 gap-6 overflow-y-auto p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-semibold">Record a payment</DialogTitle>
          <DialogDescription>
            {member ? 'Choose what was paid for, and how.' : 'Find the member who is paying.'}
          </DialogDescription>
        </DialogHeader>
        {packages.length === 0 && (
          <CustomEmptyState
            icon={PackageX}
            title="No packages on sale"
            hint="An Admin adds one in Packages. After that, you can record a payment here."
          />
        )}
        {packages.length > 0 && !member && (
          <CustomPayerSearch search={search} query={query} onQueryChange={changeQuery} onChoose={setMember} />
        )}
        {packages.length > 0 && member && (
          <CustomPaymentRecordForm
            member={member}
            packages={packages}
            coaches={coaches}
            onChangeMember={() => setMember(null)}
            onRecorded={() => changeOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CustomPaymentRecord;
