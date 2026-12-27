import CustomSection from '@/components/custom/custom-section';
import { formatPeso } from '@/lib/format';
import type { AdminDashboard } from '@/types/dashboard';

import CustomListRow from './custom-list-row';
import CustomSectionLink from './custom-section-link';

type CustomPackageSalesProps = {
  sales: AdminDashboard['package_sales'];
  total: string;
  className?: string;
};

const CustomPackageSales = ({ sales, total, className }: CustomPackageSalesProps) => (
  <CustomSection
    title="Sales by package"
    action={<CustomSectionLink href="/packages">Packages and prices</CustomSectionLink>}
    className={className}
  >
    <div className="border-t">
      <ul className="divide-y border-b">
        {sales.map((item) => (
          <CustomListRow key={item.id} title={item.name} detail={`${formatPeso(item.price)} each`}>
            <div className="flex gap-4 text-right tabular-nums">
              <span className="text-muted-foreground">{item.sold} sold</span>
              <span className="w-20">{formatPeso(item.total)}</span>
            </div>
          </CustomListRow>
        ))}
      </ul>
      <p className="flex justify-between gap-4 py-4 text-sm font-medium">
        <span>Total</span>
        <span className="font-semibold tabular-nums">{formatPeso(total)}</span>
      </p>
    </div>
  </CustomSection>
);

export default CustomPackageSales;
