import { z } from 'zod';

const CENTAVOS_PER_PESO = 100;

export const toCentavos = (amount: string): number => {
  const [pesos = '0', centavos = ''] = amount.split('.');

  return Number.parseInt(pesos, 10) * CENTAVOS_PER_PESO + Number.parseInt(centavos.padEnd(2, '0'), 10);
};

export const fromCentavos = (centavos: number): string => {
  const pesos = Math.floor(centavos / CENTAVOS_PER_PESO);
  const rest = String(centavos % CENTAVOS_PER_PESO).padStart(2, '0');

  return `${pesos}.${rest}`;
};

export const countedCashSchema = z
  .string()
  .transform((value) => value.replace(/[₱,\s]/g, ''))
  .pipe(z.string().regex(/^\d{1,8}(\.\d{1,2})?$/, 'Enter the cash you counted, like 8,850.'))
  .transform(toCentavos);
