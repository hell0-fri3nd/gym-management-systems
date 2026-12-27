import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatGymTime } from '@/lib/clock';
import type { Payment } from '@/types/payment';

import { getPersonName, METHOD_LABELS } from '../_lib/payment-format';
import CustomPaymentAmount from './custom-payment-amount';
import CustomPaymentItem from './custom-payment-item';

const COLUMNS = ['Time', 'Member', 'Item', 'Method', 'Received by', 'Amount'] as const;

type CustomPaymentTableProps = {
  payments: Payment[];
  onCancel: (payment: Payment) => void;
};

const CustomPaymentTable = ({ payments, onCancel }: CustomPaymentTableProps) => (
  <div className="hidden border-b lg:block">
    <Table>
      <TableHeader>
        <TableRow>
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
        {payments.map((payment) => (
          <TableRow key={payment.id}>
            <TableCell className="py-3 pl-0 tabular-nums">{formatGymTime(payment.created_at)}</TableCell>
            <TableCell className="py-3 font-medium whitespace-normal">{getPersonName(payment)}</TableCell>
            <TableCell className="max-w-56 py-3 whitespace-normal">
              <CustomPaymentItem payment={payment} />
            </TableCell>
            <TableCell className="py-3">{METHOD_LABELS[payment.method]}</TableCell>
            <TableCell className="py-3 whitespace-normal">{payment.received_by_name ?? '—'}</TableCell>
            <TableCell className="py-3">
              <CustomPaymentAmount payment={payment} />
            </TableCell>
            <TableCell className="py-3 pr-0 text-right">
              {!payment.cancelled_at && (
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Cancel payment from ${getPersonName(payment)}`}
                  onClick={() => onCancel(payment)}
                >
                  Cancel
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export default CustomPaymentTable;
