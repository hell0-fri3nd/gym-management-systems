import { Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Package, PackageForm } from '@/types/package';

import CustomPackageDialog from './custom-package-dialog';

type CustomPackageEditButtonProps = {
  item: Package;
  packages: Package[];
  size: 'sm' | 'default';
  onEdit: (id: string, values: PackageForm) => void;
  className?: string;
};

const CustomPackageEditButton = ({ item, packages, size, onEdit, className }: CustomPackageEditButtonProps) => (
  <CustomPackageDialog
    item={item}
    packages={packages}
    onSave={(values) => onEdit(item.id, values)}
    trigger={
      <Button variant="secondary" size={size} className={className}>
        <Pencil aria-hidden="true" />
        Edit
        <span className="sr-only">{item.name}</span>
      </Button>
    }
  />
);

export default CustomPackageEditButton;
