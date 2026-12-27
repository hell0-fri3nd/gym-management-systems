'use client';

import { useState } from 'react';
import { PackageOpen, Plus } from 'lucide-react';
import { toast } from 'sonner';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/format';
import type { Package, PackageForm } from '@/types/package';

import CustomPackageDialog from './custom-package-dialog';
import CustomPackageList from './custom-package-list';

type CustomPackageManagerProps = {
  initialPackages: Package[];
};

const CustomPackageManager = ({ initialPackages }: CustomPackageManagerProps) => {
  const [packages, setPackages] = useState(initialPackages);

  const handleAdd = (values: PackageForm) => {
    setPackages((current) => [...current, { ...values, id: crypto.randomUUID(), sold_this_month: 0 }]);
    toast.success(`${values.name} added`, {
      description: values.is_on_sale
        ? `On sale at the front desk for ${formatPeso(values.price)}.`
        : 'It stays hidden until you put it on sale.',
    });
  };

  const handleEdit = (id: string, values: PackageForm) => {
    setPackages((current) => current.map((item) => (item.id === id ? { ...item, ...values } : item)));
    toast.success(`${values.name} saved`, { description: 'Changes apply to new purchases only.' });
  };

  return (
    <>
      <CustomPageHeader
        title="Packages and prices"
        description="What members can buy at the front desk."
        actions={
          <CustomPackageDialog
            packages={packages}
            onSave={handleAdd}
            trigger={
              <Button>
                <Plus aria-hidden="true" />
                Add package
              </Button>
            }
          />
        }
      />
      <div className="flex flex-col gap-4">
        {packages.length === 0 ? (
          <CustomEmptyState icon={PackageOpen} title="No packages yet" hint="Add the first one to start selling." />
        ) : (
          <CustomPackageList packages={packages} onEdit={handleEdit} />
        )}
        <p className="text-sm text-muted-foreground">
          A price change applies to new purchases only. Packages that were sold are hidden, never deleted, so old
          payment records still make sense.
        </p>
      </div>
    </>
  );
};

export default CustomPackageManager;
