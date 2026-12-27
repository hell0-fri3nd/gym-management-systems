import { Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { Package } from '@/types/package';

import CustomPackageDialog from './custom-package-dialog';

type CustomPackageEditButtonProps = {
  item: Package;
  packages: Package[];
  size: 'sm' | 'default';
};

const CustomPackageEditButton = ({ item, packages, size }: CustomPackageEditButtonProps) => (
  <CustomPackageDialog
    item={item}
    packages={packages}
    trigger={
      <Button variant="secondary" size={size}>
        <Pencil aria-hidden="true" />
        Edit
        <span className="sr-only">{item.name}</span>
      </Button>
    }
  />
);

export default CustomPackageEditButton;
