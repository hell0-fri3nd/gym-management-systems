'use client';

import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';

import { createPackage, updatePackage } from '@/actions/package';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { ActionFailure } from '@/types/action';
import { type Package, type PackageFormInput, packageFormSchema } from '@/types/package';

import { describeSaved } from '../_lib/package-format';
import CustomPackageForm from './custom-package-form';

type CustomPackageDialogProps = {
  trigger: ReactNode;
  item?: Package;
  packages: Package[];
};

const CustomPackageDialog = ({ trigger, item, packages }: CustomPackageDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = async (values: PackageFormInput): Promise<ActionFailure | null> => {
    const failure = await (item ? updatePackage(item.id, values) : createPackage(values));

    if (failure) return failure;

    const { title, description } = describeSaved(packageFormSchema.parse(values), item !== undefined);

    setIsOpen(false);
    toast.success(title, { description });
    return null;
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
            {item
              ? 'Change the name, length, price or sale status.'
              : 'Set the name, kind, length, price and sale status.'}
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
