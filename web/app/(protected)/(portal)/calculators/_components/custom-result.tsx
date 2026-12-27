import { Calculator } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import type { Unit } from '@/types/measurement';

import type { CalculatorInput, CalculatorTab } from '../_lib/form';
import CustomBmiResult from './custom-bmi-result';
import CustomEnergyResult from './custom-energy-result';

type CustomResultProps = {
  tab: CalculatorTab;
  input: CalculatorInput | null;
  unit: Unit;
};

const CustomResult = ({ tab, input, unit }: CustomResultProps) => {
  if (input && tab === 'bmi') return <CustomBmiResult body={input.body} />;
  if (input?.energy) return <CustomEnergyResult body={input.body} input={input.energy} unit={unit} />;

  return (
    <CustomEmptyState
      icon={Calculator}
      title="No result yet"
      hint="Fill in the form, then choose Calculate."
    />
  );
};

export default CustomResult;
