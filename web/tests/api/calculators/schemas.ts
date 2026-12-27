import { z } from 'zod';

const noteSchema = z.string().includes('estimates, not medical advice');

export const bmiSchema = z.strictObject({
  note: noteSchema,
  bmi: z.number(),
  category: z.enum(['underweight', 'normal', 'overweight', 'obese']),
});

export const tdeeSchema = z.strictObject({
  note: noteSchema,
  bmr: z.number().int(),
  tdee: z.number().int(),
  tdee_without_body_fat: z.number().int(),
  lose_weight: z.number().int(),
  gain_weight: z.number().int(),
});
