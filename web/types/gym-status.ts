import { z } from 'zod';

export const gymBusynessSchema = z.enum(['quiet', 'moderate', 'busy']);

const hourLevelSchema = z.object({ hour: z.number().int(), level: z.number() });

export const weekdayPeakSchema = z.object({
  weekday: z.number().int().min(1).max(7),
  busiest_hour: z.number().int().nullable(),
  quietest_hour: z.number().int().nullable(),
  hours: z.array(hourLevelSchema),
});

export const gymStatusSchema = z.object({
  is_open: z.boolean(),
  opening_time: z.iso.time().nullable(),
  closing_time: z.iso.time().nullable(),
  busyness: gymBusynessSchema.nullable(),
  peak_hours: z.array(weekdayPeakSchema),
  last_24_hours: z.array(hourLevelSchema),
});

export type GymBusyness = z.infer<typeof gymBusynessSchema>;
export type WeekdayPeak = z.infer<typeof weekdayPeakSchema>;
export type GymStatus = z.infer<typeof gymStatusSchema>;
