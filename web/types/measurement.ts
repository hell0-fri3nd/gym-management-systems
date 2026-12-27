import { z } from 'zod';

export const unitSchema = z.enum(['metric', 'imperial']);
export const sexSchema = z.enum(['female', 'male']);
export const activitySchema = z.enum(['sedentary', 'light', 'moderate', 'very', 'extra']);

const numberSchema = (min: number, max: number, message: string) =>
  z.coerce.number({ error: message }).min(min, message).max(max, message);

export const bodyMeasurementSchema = z.object({
  height_cm: z.number().positive(),
  weight_kg: z.number().positive(),
});

export const savedMeasurementSchema = bodyMeasurementSchema.extend({
  saved_on: z.iso.date(),
});

const manilaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' });

export const measurementResponseSchema = z
  .object({
    height_cm: z.coerce.number().positive(),
    weight_kg: z.coerce.number().positive(),
    updated_at: z.iso.datetime({ offset: true }),
  })
  .transform(({ height_cm, weight_kg, updated_at }) => ({
    height_cm,
    weight_kg,
    saved_on: manilaDate.format(new Date(updated_at)),
  }));

export const CM_PER_INCH = 2.54;
export const KG_PER_POUND = 0.45359237;

export const metricBodySchema = z
  .object({
    height: numberSchema(100, 250, 'Enter a height from 100 to 250 cm.'),
    weight: numberSchema(20, 300, 'Enter a weight from 20 to 300 kg.'),
  })
  .transform(({ height, weight }) => ({ height_cm: height, weight_kg: weight }));

export const imperialBodySchema = z
  .object({
    feet: numberSchema(3, 8, 'Enter 3 to 8 feet.').int('Enter whole feet.'),
    inches: numberSchema(0, 11.9, 'Enter 0 to 11.9 inches.'),
    weight: numberSchema(44, 660, 'Enter a weight from 44 to 660 lb.'),
  })
  .transform(({ feet, inches, weight }) => ({
    height_cm: (feet * 12 + inches) * CM_PER_INCH,
    weight_kg: weight * KG_PER_POUND,
  }));

const saveConsentSchema = z.object({
  should_save: z.literal('on', 'Tick the box to save these, or skip this step.'),
});

export const MEASUREMENT_INPUT_SCHEMAS = {
  metric: z.intersection(metricBodySchema, saveConsentSchema),
  imperial: z.intersection(imperialBodySchema, saveConsentSchema),
} as const;

export const energySchema = z.object({
  sex: sexSchema,
  age: numberSchema(15, 100, 'Enter an age from 15 to 100.').int('Enter your age in whole years.'),
  body_fat: z.preprocess(
    (value) => (value === '' ? null : value),
    numberSchema(3, 60, 'Enter a body fat from 3 to 60%, or leave it empty.').nullable(),
  ),
  activity: activitySchema,
});

export type Unit = z.infer<typeof unitSchema>;
export type Sex = z.infer<typeof sexSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type BodyMeasurement = z.infer<typeof bodyMeasurementSchema>;
export type SavedMeasurement = z.infer<typeof savedMeasurementSchema>;
export type EnergyInput = z.infer<typeof energySchema>;
