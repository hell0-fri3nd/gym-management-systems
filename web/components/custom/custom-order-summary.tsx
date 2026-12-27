import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { formatDate, formatPeso } from '@/lib/format';

type CustomOrderSummaryProps = {
  memberName: string;
  memberDetail?: string;
  packageName?: string;
  startsOn?: string;
  endsOn?: string;
  total: string;
};

const formatFullDate = (date: string) => formatDate(date, { month: 'short', day: 'numeric', year: 'numeric' });

const CustomOrderSummary = ({
  memberName,
  memberDetail,
  packageName,
  startsOn,
  endsOn,
  total,
}: CustomOrderSummaryProps) => (
  <CustomPanel title="Summary" className="h-fit">
    <CustomDetailList
      items={[
        {
          label: 'Member',
          value: (
            <span className="flex flex-col gap-1">
              <span className="font-medium">{memberName || 'Not entered yet'}</span>
              {memberDetail && <span className="text-muted-foreground">{memberDetail}</span>}
            </span>
          ),
        },
        { label: 'Package', value: <span className="font-medium">{packageName ?? 'Not chosen yet'}</span> },
        {
          label: 'Dates',
          value: (
            <span className="font-medium">
              {startsOn && endsOn ? `${formatFullDate(startsOn)} to ${formatFullDate(endsOn)}` : 'Not chosen yet'}
            </span>
          ),
        },
        { label: 'Total', value: formatPeso(total), isTotal: true },
      ]}
    />
  </CustomPanel>
);

export default CustomOrderSummary;
