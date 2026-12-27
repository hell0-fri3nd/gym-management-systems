import { getFieldErrors } from '@/lib/validation';
import {
  type Activity,
  type BodyMeasurement,
  CM_PER_INCH,
  type EnergyInput,
  energySchema,
  imperialBodySchema,
  KG_PER_POUND,
  metricBodySchema,
  type SavedMeasurement,
  type Sex,
  type Unit,
} from '@/types/measurement';

export type CalculatorTab = 'bmi' | 'tdee';

export type CalculatorValues = {
  height: string;
  feet: string;
  inches: string;
  weight: string;
  sex: Sex;
  age: string;
  body_fat: string;
  activity: Activity;
};

export type FieldErrors = Record<string, string>;

export type CalculatorInput = {
  body: BodyMeasurement;
  energy: EnergyInput | null;
};

type ParsedForm = { ok: true; input: CalculatorInput } | { ok: false; errors: FieldErrors };

export const SAMPLE_SAVED: SavedMeasurement = { height_cm: 160, weight_kg: 58, saved_on: '2026-12-20' };

export const SAMPLE_VALUES: CalculatorValues = {
  height: '160',
  feet: '5',
  inches: '3',
  weight: '58',
  sex: 'female',
  age: '32',
  body_fat: '24',
  activity: 'moderate',
};

const BODY_SCHEMAS = { metric: metricBodySchema, imperial: imperialBodySchema } as const satisfies Record<Unit, unknown>;

export const parseForm = (values: CalculatorValues, unit: Unit, tab: CalculatorTab): ParsedForm => {
  const body = BODY_SCHEMAS[unit].safeParse(values);
  const energy = energySchema.safeParse(values);
  const energyErrors = tab === 'tdee' && energy.error ? getFieldErrors(energy.error) : {};

  if (!body.success) return { ok: false, errors: { ...getFieldErrors(body.error), ...energyErrors } };
  if (tab === 'tdee' && !energy.success) return { ok: false, errors: energyErrors };

  return { ok: true, input: { body: body.data, energy: energy.data ?? null } };
};

const roundToTenth = (value: number): number => Math.round(value * 10) / 10;

export const convertBody = (values: CalculatorValues, from: Unit): Partial<CalculatorValues> => {
  const body = BODY_SCHEMAS[from].safeParse(values);

  if (!body.success) return { height: '', feet: '', inches: '', weight: '' };

  const { height_cm, weight_kg } = body.data;

  if (from === 'imperial') {
    return { height: String(Math.round(height_cm)), weight: String(roundToTenth(weight_kg)) };
  }

  const totalInches = roundToTenth(height_cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);

  return {
    feet: String(feet),
    inches: String(roundToTenth(totalInches - feet * 12)),
    weight: String(roundToTenth(weight_kg / KG_PER_POUND)),
  };
};
