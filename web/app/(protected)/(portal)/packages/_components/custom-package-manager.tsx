'use client';

import { PackageOpen, Plus } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import { Button } from '@/components/ui/button';
import type { Package } from '@/types/package';

import CustomPackageDialog from './custom-package-dialog';
import CustomPackageList from './custom-package-list';

type CustomPackageManagerProps = {
  packages: Package[];
};

const CustomPackageManager = ({ packages }: CustomPackageManagerProps) => (
  <>
    <CustomPageHeader
      title="Packages and prices"
      description="What members can buy at the front desk."
      actions={
        <CustomPackageDialog
          packages={packages}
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
        <CustomPackageList packages={packages} />
      )}
      <p className="text-sm text-muted-foreground">
        A price change applies to new purchases only. Packages that were sold are hidden, never deleted, so old payment
        records still make sense.
      </p>
    </div>
  </>
);

export default CustomPackageManager;
