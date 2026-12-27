'use client';

import { type ComponentProps, useState } from 'react';
import { PackageX, Plus, UserX } from 'lucide-react';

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

import CustomSellPackForm from './custom-sell-pack-form';

type CustomSellPackProps = Omit<ComponentProps<typeof CustomSellPackForm>, 'onSold'>;

const CustomSellPack = (props: CustomSellPackProps) => {
  const { member, packages, coaches } = props;
  const [isOpen, setIsOpen] = useState(false);
  const hasPackages = packages.length > 0;
  const hasCoaches = coaches.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Plus aria-hidden="true" />
          Sell coaching pack
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 gap-6 overflow-y-auto p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-semibold">Sell a coaching pack</DialogTitle>
          <DialogDescription className="wrap-anywhere">For {member.name}.</DialogDescription>
        </DialogHeader>
        {!hasPackages && (
          <CustomEmptyState
            icon={PackageX}
            title="No coaching packages on sale"
            hint="An Admin adds one in Packages. After that, you can sell it here."
          />
        )}
        {hasPackages && !hasCoaches && (
          <CustomEmptyState
            icon={UserX}
            title="No active coaches"
            hint="An Admin adds a coach in Staff accounts. A pack is always with one coach."
          />
        )}
        {hasPackages && hasCoaches && <CustomSellPackForm {...props} onSold={() => setIsOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
};

export default CustomSellPack;
