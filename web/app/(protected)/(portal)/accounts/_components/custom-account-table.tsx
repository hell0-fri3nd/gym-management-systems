import { Pencil } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPhone } from '@/lib/format';
import { formatRoles } from '@/lib/navigation';
import type { StaffAccount } from '@/types/account';

import CustomAccountStatus from './custom-account-status';

type CustomAccountTableProps = {
  accounts: StaffAccount[];
  onEdit: (account: StaffAccount) => void;
};

const COLUMNS = ['Name', 'Role', 'Contact number', 'Signs in with', 'Last seen', 'Status'] as const;

const describeSignIn = ({ has_password: hasPassword, has_pin: hasPin }: StaffAccount) => {
  if (!hasPassword) return 'No password yet';

  return hasPin ? 'Password and PIN' : 'Password';
};

const CustomAccountTable = ({ accounts, onEdit }: CustomAccountTableProps) => {
  const renderEdit = (account: StaffAccount) => (
    <Button variant="secondary" size="sm" aria-label={`Edit ${account.name}`} onClick={() => onEdit(account)}>
      <Pencil aria-hidden="true" />
      Edit
    </Button>
  );

  return (
    <>
      <div className="hidden lg:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {COLUMNS.map((column) => (
                <TableHead key={column} className="text-muted-foreground first:pl-0">
                  {column}
                </TableHead>
              ))}
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="border-b">
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell className="py-3 pl-0 font-medium">{account.name}</TableCell>
                <TableCell className="py-3">{formatRoles(account.roles)}</TableCell>
                <TableCell className="py-3 tabular-nums">{formatPhone(account.contact_number)}</TableCell>
                <TableCell className="max-w-44 py-3 whitespace-normal">{describeSignIn(account)}</TableCell>
                <TableCell className="py-3">{account.last_seen_label}</TableCell>
                <TableCell className="py-3">
                  <CustomAccountStatus isActive={account.is_active} />
                </TableCell>
                <TableCell className="py-3 pr-0 text-right">{renderEdit(account)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col divide-y border-b text-sm lg:hidden">
        {accounts.map((account) => (
          <li key={account.id} className="flex flex-col items-start gap-3 py-4">
            <h2 className="font-medium">{account.name}</h2>
            <dl className="grid w-full grid-cols-2 gap-x-4 gap-y-3">
              {[
                { label: 'Role', value: formatRoles(account.roles) },
                { label: 'Contact number', value: formatPhone(account.contact_number) },
                { label: 'Signs in with', value: describeSignIn(account) },
                { label: 'Last seen', value: account.last_seen_label },
                { label: 'Status', value: <CustomAccountStatus isActive={account.is_active} /> },
              ].map((item) => (
                <div key={item.label} className="flex min-w-0 flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
            {renderEdit(account)}
          </li>
        ))}
      </ul>
    </>
  );
};

export default CustomAccountTable;
