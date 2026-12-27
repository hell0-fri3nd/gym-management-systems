import CustomSection from '@/components/custom/custom-section';
import { formatPeso } from '@/lib/format';
import type { SalesReport } from '@/types/report';

import CustomReportTable from './custom-report-table';

type CustomSalesByStaffProps = {
  staff: SalesReport['staff'];
};

const CustomSalesByStaff = ({ staff }: CustomSalesByStaffProps) => (
  <CustomSection title="Sales per staff member">
    {staff.length > 0 && (
      <CustomReportTable
        label="Sales per staff member"
        columns={['Received by', 'Payments', 'Total']}
        isLastColumnRight
        rows={staff.map((person) => ({
          id: person.user_id,
          title: person.name ?? 'Removed account',
          cells: [String(person.count), formatPeso(person.total)],
        }))}
      />
    )}
    <p className="text-sm text-muted-foreground">Cancelled payments are not counted.</p>
  </CustomSection>
);

export default CustomSalesByStaff;
