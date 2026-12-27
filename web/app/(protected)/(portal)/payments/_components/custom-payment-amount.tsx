import { formatPeso } from '@/lib/format';
import type { Payment } from '@/types/payment';

type CustomPaymentAmountProps = {
  payment: Payment;
};

const CustomPaymentAmount = ({ payment }: CustomPaymentAmountProps) => {
  const amount = formatPeso(payment.amount);

  if (!payment.cancelled_at) return <span className="tabular-nums">{amount}</span>;

  return <s className="text-muted-foreground tabular-nums">{amount}</s>;
};

export default CustomPaymentAmount;
