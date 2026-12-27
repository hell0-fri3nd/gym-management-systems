import { type BodyMeasurement, CM_PER_INCH, imperialBodySchema, KG_PER_POUND, metricBodySchema, type Unit } from '@/types/measurement';

export type BodyValues = {
  height: string;
  feet: string;
  inches: string;
  weight: string;
};

export const BODY_SCHEMAS = { metric: metricBodySchema, imperial: imperialBodySchema } as const satisfies Record<Unit, unknown>;

const EMPTY_BODY: BodyValues = { height: '', feet: '', inches: '', weight: '' };

const roundToTenth = (value: number): number => Math.round(value * 10) / 10;

const toMetricValues = ({ height_cm, weight_kg }: BodyMeasurement) => ({
  height: String(roundToTenth(height_cm)),
  weight: String(roundToTenth(weight_kg)),
});

const toImperialValues = ({ height_cm, weight_kg }: BodyMeasurement) => {
  const totalInches = roundToTenth(height_cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / 12);

  return {
    feet: String(feet),
    inches: String(roundToTenth(totalInches - feet * 12)),
    weight: String(roundToTenth(weight_kg / KG_PER_POUND)),
  };
};

export const createBodyValues = (body: BodyMeasurement | null): BodyValues =>
  body ? { ...EMPTY_BODY, ...toMetricValues(body) } : EMPTY_BODY;

export const convertBody = (values: BodyValues, from: Unit): Partial<BodyValues> => {
  const body = BODY_SCHEMAS[from].safeParse(values);

  if (!body.success) return EMPTY_BODY;

  return from === 'imperial' ? toMetricValues(body.data) : toImperialValues(body.data);
};
