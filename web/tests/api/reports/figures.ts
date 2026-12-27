import { expect } from '@playwright/test';

import { parseCsv } from '../../e2e/figures';
import { expectStatus, send } from '../support/client';

type ReportName = 'sales' | 'attendance';

type Period = {
  period: 'day' | 'month';
  day: string;
};

export const toCentavos = (amount: string): number => Math.round(Number(amount) * 100);

export const addUp = (amounts: readonly string[]): number =>
  amounts.reduce((sum, amount) => sum + toCentavos(amount), 0);

export const readCsv = async (name: ReportName, { period, day }: Period): Promise<string[][]> => {
  const answer = await send('admin', 'GET', `/reports/${name}?period=${period}&day=${day}&format=csv`);
  const covered = period === 'month' ? day.slice(0, 7) : day;

  expectStatus(answer, 200);
  expect(answer.headers['content-type']).toBe('text/csv; charset=utf-8');
  expect(answer.headers['content-disposition']).toBe(`attachment; filename="${name}-${covered}.csv"`);

  return parseCsv(answer.text);
};
