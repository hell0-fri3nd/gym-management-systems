import type { Metadata } from 'next';
import { z } from 'zod';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { measurementData } from '@/data/measurement';
import { requireRole } from '@/lib/session';

import CustomCalculators from './_components/custom-calculators';

export const metadata: Metadata = { title: 'Calculators' };

const searchSchema = z.object({ tab: z.enum(['bmi', 'tdee']).catch('bmi') });

const CalculatorsPage = async ({ searchParams }: PageProps<'/calculators'>) => {
  await requireRole('/calculators');

  const { tab } = searchSchema.parse(await searchParams);
  const saved = await measurementData.get();

  return (
    <>
      <CustomPageHeader title="Calculators" description="For anyone signed in. Open to members, coaches and staff." />
      <CustomCalculators tab={tab} saved={saved} />
    </>
  );
};

export default CalculatorsPage;
