import CustomStatusBadge from '@/components/custom/custom-status-badge';
import type { Payment } from '@/types/payment';

type CustomPaymentItemProps = {
  payment: Payment;
};

const CustomPaymentItem = ({ payment }: CustomPaymentItemProps) => (
  <div className="flex min-w-0 flex-col items-end gap-1 lg:items-start">
    <span>{payment.item_name}</span>
    {payment.cancelled_at && (
      <CustomStatusBadge
        tone="expired"
        label={`Cancelled by ${payment.cancelled_by_name ?? 'an Admin'}: ${payment.cancel_reason ?? ''}`}
        appearance="plain"
        className="max-w-full min-w-0 shrink justify-start wrap-anywhere"
      />
    )}
  </div>
);

export default CustomPaymentItem;
