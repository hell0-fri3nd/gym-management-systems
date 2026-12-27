'use client';

import type { Unit } from '@/types/measurement';

import type { CalculatorValues, FieldErrors } from '../_lib/form';
import CustomNumberField from './custom-number-field';

export type CalculatorFieldsProps = {
  values: CalculatorValues;
  errors: FieldErrors;
  unit: Unit;
  onChange: (change: Partial<CalculatorValues>) => void;
};

type CustomBodyFieldsProps = CalculatorFieldsProps & {
  hasUnitInLabel?: boolean;
};

const CustomBodyFields = ({ values, errors, unit, onChange, hasUnitInLabel = false }: CustomBodyFieldsProps) => {
  const describe = (label: string, unitName: string) =>
    hasUnitInLabel ? { label: `${label} (${unitName})` } : { label, hint: unitName };

  return (
    <>
      {unit === 'metric' ? (
        <CustomNumberField
          id="height"
          {...describe('Height', 'cm')}
          error={errors.height}
          value={values.height}
          onChange={(height) => onChange({ height })}
        />
      ) : (
        <div role="group" aria-label="Height" className="grid grid-cols-2 gap-3">
          <CustomNumberField
            id="feet"
            {...describe('Height', 'ft')}
            error={errors.feet}
            value={values.feet}
            onChange={(feet) => onChange({ feet })}
          />
          <CustomNumberField
            id="inches"
            {...describe('Inches', 'in')}
            error={errors.inches}
            value={values.inches}
            onChange={(inches) => onChange({ inches })}
          />
        </div>
      )}
      <CustomNumberField
        id="weight"
        {...describe('Weight', unit === 'metric' ? 'kg' : 'lb')}
        error={errors.weight}
        value={values.weight}
        onChange={(weight) => onChange({ weight })}
      />
    </>
  );
};

export default CustomBodyFields;
