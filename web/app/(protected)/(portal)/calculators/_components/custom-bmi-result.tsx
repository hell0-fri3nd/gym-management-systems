import { Triangle } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { BodyMeasurement } from '@/types/measurement';

import { getBmi, getBmiCategory } from '../_lib/formulas';

type CustomBmiResultProps = {
  body: BodyMeasurement;
};

const SCALE_START = 10;
const SCALE_END = 40;

const CustomBmiResult = ({ body }: CustomBmiResultProps) => {
  const bmi = getBmi(body);
  const category = getBmiCategory(bmi);
  const position = ((bmi - SCALE_START) / (SCALE_END - SCALE_START)) * 100;
  const markerPosition = Math.min(100, Math.max(0, position));

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-sm text-muted-foreground">Your BMI</h2>
        <p className="text-5xl font-semibold tracking-tight tabular-nums">{bmi.toFixed(1)}</p>
        <p className={cn('text-sm font-medium', category?.className)}>{category?.label}</p>
      </div>
      <div className="flex flex-col gap-2">
        <div aria-hidden="true" className="relative h-4">
          <Triangle
            className="absolute size-3 -translate-x-1/2 rotate-180 fill-current"
            style={{ left: `${markerPosition}%` }}
          />
        </div>
        <div aria-hidden="true" className="grid h-2.5 grid-cols-[8.5fr_6.5fr_5fr_10fr] gap-0.5">
          <span className="rounded-sm bg-chart-2" />
          <span className="rounded-sm bg-active" />
          <span className="rounded-sm bg-chart-1" />
          <span className="rounded-sm bg-destructive" />
        </div>
        <ul aria-label="BMI ranges" className="flex flex-wrap justify-between gap-x-2 text-xs text-muted-foreground">
          <li>
            <span className="sr-only">Underweight: </span>Under 18.5
          </li>
          <li>
            <span className="sr-only">Normal weight: </span>18.5 to 24.9
          </li>
          <li>
            <span className="sr-only">Overweight: </span>25 to 29.9
          </li>
          <li>
            <span className="sr-only">Obese: </span>30 and up
          </li>
        </ul>
      </div>
      <p className="text-sm text-muted-foreground">
        BMI uses only height and weight. It can&apos;t tell muscle from fat, so a strong lifter can show as overweight.
      </p>
    </>
  );
};

export default CustomBmiResult;
