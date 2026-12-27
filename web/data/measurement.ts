import 'server-only';

import { z } from 'zod';

import { apiFetch } from '@/data/api-client';
import { NotFoundError } from '@/lib/errors';
import { type BodyMeasurement, measurementResponseSchema, type SavedMeasurement } from '@/types/measurement';

const MEASUREMENT_PATH = '/users/me/body-measurement';

const roundToHundredth = (value: number) => Math.round(value * 100) / 100;

const nullWhenNotFound = (error: unknown) => {
  if (error instanceof NotFoundError) return null;
  throw error;
};

export const measurementData = {
  get: (): Promise<SavedMeasurement | null> =>
    apiFetch(MEASUREMENT_PATH, { schema: measurementResponseSchema }).catch(nullWhenNotFound),

  save: ({ height_cm, weight_kg }: BodyMeasurement): Promise<SavedMeasurement> =>
    apiFetch(MEASUREMENT_PATH, {
      method: 'PUT',
      body: { height_cm: roundToHundredth(height_cm), weight_kg: roundToHundredth(weight_kg) },
      schema: measurementResponseSchema,
    }),

  delete: async (): Promise<void> => {
    await apiFetch(MEASUREMENT_PATH, { method: 'DELETE', schema: z.undefined() }).catch(nullWhenNotFound);
  },
};
