import type { CsvTable } from '@/lib/csv';
import type { Report, SalesDay } from '@/types/report';

const SALES_COLUMNS = ['Date', 'Memberships', 'Walk-ins', 'Cancelled', 'Total'];

const toSalesRow = (day: SalesDay): string[] => [day.date, day.memberships, day.walk_ins, day.cancelled, day.total];

export const getReportCsv = (report: Report): CsvTable | null => {
  if (report.kind === 'empty') return null;
  if (report.kind === 'sales-month') return { columns: SALES_COLUMNS, rows: report.sales.days.map(toSalesRow) };
  if (report.kind === 'sales-day') return { columns: SALES_COLUMNS, rows: [toSalesRow(report.day)] };

  if (report.kind === 'attendance') {
    return {
      columns: ['Average check-ins', ...report.attendance.hours],
      rows: report.attendance.weekdays.map((weekday) => [weekday.label, ...weekday.averages.map(String)]),
    };
  }

  return {
    columns: ['Date', 'Staff', 'Hours', 'Cash expected', 'Cash counted', 'Difference', 'Note'],
    rows: report.shifts.map((shift) => [
      shift.date,
      shift.staff_name,
      shift.hours_label,
      shift.cash_expected,
      shift.cash_counted,
      shift.difference,
      shift.note ?? '',
    ]),
  };
};
