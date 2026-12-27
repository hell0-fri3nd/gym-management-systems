import { type BodyValues, BODY_SCHEMAS, createBodyValues } from '@/lib/body-values';
import { getFieldErrors } from '@/lib/validation';
import {
  type Activity,
  type BodyMeasurement,
  type EnergyInput,
  energySchema,
  type Sex,
  type Unit,
} from '@/types/measurement';

export type CalculatorTab = 'bmi' | 'tdee';

export type CalculatorValues = BodyValues & {
  sex: Sex;
  age: string;
  body_fat: string;
  activity: Activity;
};

export type FieldErrors = Record<string, string>;

export type CalculatorFieldsProps = {
  values: CalculatorValues;
  errors: FieldErrors;
  unit: Unit;
  onChange: (change: Partial<CalculatorValues>) => void;
};

export type CalculatorInput = {
  body: BodyMeasurement;
  energy: EnergyInput | null;
};

type ParsedForm = { ok: true; input: CalculatorInput } | { ok: false; errors: FieldErrors };

export const createValues = (saved: BodyMeasurement | null): CalculatorValues => ({
  ...createBodyValues(saved),
  sex: 'female',
  age: '',
  body_fat: '',
  activity: 'moderate',
});

export const parseForm = (values: CalculatorValues, unit: Unit, tab: CalculatorTab): ParsedForm => {
  const body = BODY_SCHEMAS[unit].safeParse(values);
  const energy = energySchema.safeParse(values);
  const energyErrors = tab === 'tdee' && energy.error ? getFieldErrors(energy.error) : {};

  if (!body.success) return { ok: false, errors: { ...getFieldErrors(body.error), ...energyErrors } };
  if (tab === 'tdee' && !energy.success) return { ok: false, errors: energyErrors };

  return { ok: true, input: { body: body.data, energy: energy.data ?? null } };
};
