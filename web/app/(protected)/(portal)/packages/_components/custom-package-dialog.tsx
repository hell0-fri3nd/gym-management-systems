'use client';

import { type ReactNode, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { Package, PackageForm } from '@/types/package';

import CustomPackageForm from './custom-package-form';

type CustomPackageDialogProps = {
  trigger: ReactNode;
  item?: Package;
  packages: Package[];
  onSave: (values: PackageForm) => void;
};

const CustomPackageDialog = ({ trigger, item, packages, onSave }: CustomPackageDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = (values: PackageForm) => {
    setIsOpen(false);
    onSave(values);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-1 gap-6 overflow-y-auto p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 text-lg font-semibold wrap-anywhere">
            {item ? `Edit ${item.name}` : 'Add a package'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {item ? 'Change the name, length, price or sale status.' : 'Set the name, length, price and sale status.'}
          </DialogDescription>
        </DialogHeader>
        <CustomPackageForm
          item={item}
          takenNames={packages.filter(({ id }) => id !== item?.id).map(({ name }) => name.toLowerCase())}
          onSave={handleSave}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CustomPackageDialog;
