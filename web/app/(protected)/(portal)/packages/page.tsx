import type { Metadata } from 'next';

import { packageData } from '@/data/package';
import { requireRole } from '@/lib/session';

import CustomPackageManager from './_components/custom-package-manager';

export const metadata: Metadata = { title: 'Packages and prices' };

const PackagesPage = async () => {
  await requireRole('/packages');

  const packages = await packageData.list();

  return <CustomPackageManager initialPackages={packages} />;
};

export default PackagesPage;
