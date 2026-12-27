import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPeso } from '@/lib/format';
import type { Package, PackageForm } from '@/types/package';

import { formatPackageLength } from '../_lib/package-format';
import CustomPackageEditButton from './custom-package-edit-button';

type CustomPackageListProps = {
  packages: Package[];
  onEdit: (id: string, values: PackageForm) => void;
};

const COLUMNS = ['Package', 'Length', 'Price', 'Sold this month', 'Status'] as const;

const renderStatus = (isOnSale: boolean) =>
  isOnSale ? (
    <CustomStatusBadge tone="active" appearance="plain" label="On sale" />
  ) : (
    <span className="text-muted-foreground">Hidden</span>
  );

const CustomPackageList = ({ packages, onEdit }: CustomPackageListProps) => (
  <>
    <div className="hidden border-b lg:block">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {COLUMNS.map((column) => (
              <TableHead key={column} className="text-muted-foreground first:pl-0">
                {column}
              </TableHead>
            ))}
            <TableHead className="pr-0">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {packages.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="py-3 pl-0 font-medium whitespace-normal wrap-anywhere">{item.name}</TableCell>
              <TableCell className="tabular-nums">{formatPackageLength(item)}</TableCell>
              <TableCell className="tabular-nums">{formatPeso(item.price)}</TableCell>
              <TableCell className="tabular-nums">{item.sold_this_month}</TableCell>
              <TableCell>{renderStatus(item.is_on_sale)}</TableCell>
              <TableCell className="pr-0 text-right">
                <CustomPackageEditButton item={item} packages={packages} onEdit={onEdit} size="sm" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <ul className="flex flex-col divide-y border-b lg:hidden">
      {packages.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 py-4 first:pt-0">
          <dl className="flex flex-col gap-2 text-sm">
            {[
              { label: 'Package', value: <span className="font-medium">{item.name}</span> },
              { label: 'Length', value: formatPackageLength(item) },
              { label: 'Price', value: formatPeso(item.price) },
              { label: 'Sold this month', value: item.sold_this_month },
              { label: 'Status', value: renderStatus(item.is_on_sale) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 text-right wrap-anywhere tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <CustomPackageEditButton
            item={item}
            packages={packages}
            onEdit={onEdit}
            size="default"
          />
        </li>
      ))}
    </ul>
  </>
);

export default CustomPackageList;
