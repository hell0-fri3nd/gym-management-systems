export type CsvTable = {
  columns: string[];
  rows: string[][];
};

const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;
const FORMULA_START = /^\s*[=+\-@\t\r]/;

const toCell = (value: string): string => {
  const isFormula = FORMULA_START.test(value) && !PLAIN_NUMBER.test(value);
  const safeValue = isFormula ? `'${value}` : value;

  return `"${safeValue.replaceAll('"', '""')}"`;
};

export const toCsv = ({ columns, rows }: CsvTable): string =>
  [columns, ...rows].map((row) => row.map(toCell).join(',')).join('\r\n');
