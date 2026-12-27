import CustomDetailList from '@/components/custom/custom-detail-list';
import type { BodyMeasurement, EnergyInput, Unit } from '@/types/measurement';

import { formatCalories, getEnergy } from '../_lib/formulas';

type CustomEnergyResultProps = {
  body: BodyMeasurement;
  input: EnergyInput;
  unit: Unit;
};

const CustomEnergyResult = ({ body, input, unit }: CustomEnergyResultProps) => {
  const { bmr, tdee, tdeeWithoutBodyFat, lose, gain } = getEnergy(body, input);
  const weeklyLoss = unit === 'metric' ? '0.5 kg' : '1 lb';

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-sm text-muted-foreground">Calories you burn in a day (TDEE)</h2>
        <p className="text-5xl font-semibold tracking-tight tabular-nums">{formatCalories(tdee)}</p>
        <p className="text-sm text-muted-foreground">With your activity level</p>
      </div>
      <div className="flex flex-col gap-1 border-t border-foreground/10 pt-5">
        <h3 className="text-sm text-muted-foreground">Calories you burn at rest (BMR)</h3>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">{formatCalories(bmr)}</p>
      </div>
      <CustomDetailList
        items={[
          { label: `To lose about ${weeklyLoss} a week`, value: `${formatCalories(lose)} a day` },
          { label: 'To keep your weight', value: `${formatCalories(tdee)} a day` },
          { label: 'To gain slowly', value: `${formatCalories(gain)} a day` },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        {input.body_fat === null
          ? 'Add your body fat % for a closer estimate.'
          : `Uses your body fat % for a closer estimate. Without it, the estimate is ${formatCalories(tdeeWithoutBodyFat)} a day.`}
      </p>
    </>
  );
};

export default CustomEnergyResult;
