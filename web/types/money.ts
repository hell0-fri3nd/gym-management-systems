import { z } from 'zod';

export const moneySchema = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .transform((value) => {
    const [whole = '0', cents = ''] = value.split('.');

    return `${whole}.${cents.slice(0, 2).padEnd(2, '0')}`;
  });
