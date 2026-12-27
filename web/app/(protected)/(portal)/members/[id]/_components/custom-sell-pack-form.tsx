'use client';

import CustomCashReceived from '@/components/custom/custom-cash-received';
import CustomCoachField from '@/components/custom/custom-coach-field';
import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPanel from '@/components/custom/custom-panel';
import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { formatPeso } from '@/lib/format';
import type { Coach } from '@/types/coaching';

import type { Receiver } from '../../_lib/receiver';
import { formatSessions, type PackBuyer, type PackOption } from '../_lib/pack-sale';
import { usePackSale } from '../_lib/use-pack-sale';
import CustomPackPicker from './custom-pack-picker';

type CustomSellPackFormProps = {
  member: PackBuyer;
  packages: PackOption[];
  coaches: Coach[];
  receiver: Receiver;
  onSold: () => void;
};

const CustomSellPackForm = ({ member, packages, coaches, receiver, onSold }: CustomSellPackFormProps) => {
  const sale = usePackSale({ member, packages, coaches, onSold });
  const { selectedPackage, coach, total, isSaving } = sale;

  return (
    <form noValidate onSubmit={sale.handleSubmit} className="flex min-w-0 flex-col gap-6">
      <CustomPackPicker packages={packages} value={sale.packageId} onChange={sale.setPackageId} />
      <CustomCoachField
        label="Coach"
        coaches={coaches}
        value={sale.coachId}
        onChange={sale.setCoachId}
        error={sale.coachError}
      />
      <CustomPaymentMethod value={sale.method} onChange={sale.setMethod} />
      {sale.method === 'cash' && (
        <CustomCashReceived
          total={total}
          value={sale.amountReceived}
          onChange={sale.setAmountReceived}
          hasSubmitted={sale.hasSubmitted}
        />
      )}
      <CustomPanel title="Summary">
        <CustomDetailList
          items={[
            { label: 'Member', value: `${member.name}, ${member.account_number}` },
            {
              label: 'Package',
              value: selectedPackage
                ? `${selectedPackage.name}, ${formatSessions(selectedPackage.length)}`
                : 'Not chosen yet',
            },
            { label: 'Coach', value: coach?.name ?? 'Not chosen yet' },
            { label: 'Total', value: formatPeso(total), isTotal: true },
          ]}
        />
      </CustomPanel>
      <p className="text-sm text-muted-foreground">
        Received by {receiver.name}, {receiver.label.toLowerCase()}. A recorded payment can&apos;t be deleted. Only the
        Admin can cancel one, and must give a reason.
      </p>
      {sale.error && <CustomFormMessage message={sale.error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Recording…' : 'Record payment and sell'}
        </Button>
      </div>
    </form>
  );
};

export default CustomSellPackForm;
