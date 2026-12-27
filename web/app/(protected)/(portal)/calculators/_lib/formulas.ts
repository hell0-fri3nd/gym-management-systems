import type { Activity, BodyMeasurement, EnergyInput } from '@/types/measurement';

export const ACTIVITY_LEVELS = {
  sedentary: { label: 'Not very active: little or no exercise', factor: 1.2 },
  light: { label: 'Lightly active: exercise 1 to 3 days a week', factor: 1.375 },
  moderate: { label: 'Moderately active: exercise 3 to 5 days a week', factor: 1.55 },
  very: { label: 'Very active: exercise 6 to 7 days a week', factor: 1.725 },
  extra: { label: 'Extra active: hard exercise every day or a physical job', factor: 1.9 },
} as const satisfies Record<Activity, { label: string; factor: number }>;

const SEX_OFFSETS = { female: -161, male: 5 } as const;
const LOSE_CALORIES = 500;
const GAIN_CALORIES = 300;

const BMI_CATEGORIES = [
  { below: 18.5, label: 'Underweight', className: 'text-muted-foreground' },
  { below: 25, label: 'Normal weight', className: 'text-active' },
  { below: 30, label: 'Overweight', className: 'text-expiring' },
  { below: Infinity, label: 'Obese', className: 'text-destructive' },
] as const;

export const getBmi = ({ height_cm, weight_kg }: BodyMeasurement): number =>
  Math.round((weight_kg / (height_cm / 100) ** 2) * 10) / 10;

export const getBmiCategory = (bmi: number): { label: string; className: string } | undefined =>
  BMI_CATEGORIES.find(({ below }) => bmi < below);

const getMifflinBmr = ({ height_cm, weight_kg }: BodyMeasurement, { sex, age }: EnergyInput): number =>
  10 * weight_kg + 6.25 * height_cm - 5 * age + SEX_OFFSETS[sex];

const getKatchBmr = ({ weight_kg }: BodyMeasurement, bodyFat: number): number =>
  370 + 21.6 * weight_kg * (1 - bodyFat / 100);

type Energy = {
  bmr: number;
  tdee: number;
  tdeeWithoutBodyFat: number;
  lose: number;
  gain: number;
};

export const getEnergy = (body: BodyMeasurement, input: EnergyInput): Energy => {
  const { factor } = ACTIVITY_LEVELS[input.activity];
  const mifflinBmr = getMifflinBmr(body, input);
  const bmr = input.body_fat === null ? mifflinBmr : getKatchBmr(body, input.body_fat);
  const tdee = Math.round(bmr * factor);

  return {
    bmr: Math.round(bmr),
    tdee,
    tdeeWithoutBodyFat: Math.round(mifflinBmr * factor),
    lose: tdee - LOSE_CALORIES,
    gain: tdee + GAIN_CALORIES,
  };
};

export const formatCalories = (calories: number): string => calories.toLocaleString('en-US');
