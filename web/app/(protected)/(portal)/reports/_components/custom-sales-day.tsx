import { formatPeso } from '@/lib/format';
import type { SalesDay } from '@/types/report';

import CustomReportStats from './custom-report-stats';

type CustomSalesDayProps = {
  day: SalesDay;
};

const CustomSalesDay = ({ day }: CustomSalesDayProps) => (
  <CustomReportStats
    stats={[
      { label: 'Total sales', value: formatPeso(day.total) },
      { label: 'Memberships', value: formatPeso(day.memberships) },
      { label: 'Walk-ins and day passes', value: formatPeso(day.walk_ins) },
      { label: 'Cancelled', value: formatPeso(day.cancelled), hint: 'Not counted' },
    ]}
  />
);

export default CustomSalesDay;
