import CustomStatusBadge from '@/components/custom/custom-status-badge';
import type { Payment } from '@/types/payment';

type CustomPaymentItemProps = {
  payment: Payment;
};

const CustomPaymentItem = ({ payment }: CustomPaymentItemProps) => (
  <div className="flex min-w-0 flex-col items-end gap-1 lg:items-start">
    <span>{payment.item}</span>
    {payment.cancellation && (
      <CustomStatusBadge
        tone="expired"
        label={`Cancelled by ${payment.cancellation.cancelled_by}: ${payment.cancellation.reason}`}
        appearance="plain"
        className="max-w-full min-w-0 shrink justify-start wrap-anywhere"
      />
    )}
  </div>
);

export default CustomPaymentItem;
