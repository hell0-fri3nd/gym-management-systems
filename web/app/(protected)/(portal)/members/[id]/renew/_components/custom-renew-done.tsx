import Link from 'next/link';
import { CircleCheck } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';
import { formatDate, formatPeso, SAMPLE_TODAY } from '@/lib/format';
import type { Member } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

type CustomRenewDoneProps = {
  member: Member;
  selectedPackage: Package;
  endsOn: string;
  method: PaymentMethod;
  receiverName: string;
  isActiveAgain: boolean;
};

const METHOD_LABELS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

const CustomRenewDone = ({
  member,
  selectedPackage,
  endsOn,
  method,
  receiverName,
  isActiveAgain,
}: CustomRenewDoneProps) => {
  const canCheckIn = isActiveAgain || member.ends_on >= SAMPLE_TODAY;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <CircleCheck aria-hidden="true" className="size-9 text-active" />
        <h2 className="text-2xl font-semibold tracking-tight wrap-break-word">
          {member.full_name} is {isActiveAgain ? 'active again' : 'renewed'}
        </h2>
        <CustomDetailList
          className="font-medium"
          items={[
            { label: 'Account number', value: member.account_number },
            {
              label: 'Membership',
              value: `${selectedPackage.name}, active until ${formatDate(endsOn, { month: 'long', day: 'numeric', year: 'numeric' })}`,
            },
            {
              label: 'Paid',
              value: `${formatPeso(selectedPackage.price)} ${METHOD_LABELS[method]}, received by ${receiverName}`,
            },
          ]}
        />
        <p className="text-sm text-muted-foreground">
          {canCheckIn
            ? 'They can check in right away with the gym web app.'
            : 'They can check in from the day the new membership starts.'}
        </p>
        <div className="flex flex-col gap-2 md:flex-row">
          <Button asChild>
            <Link href="/check-in">Check in now</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </div>
      </div>
      <CustomPanel className="h-fit text-sm">
        <h2 className="font-semibold">How to check in</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          <li>Scan the QR on the front desk screen with their phone camera</li>
          <li>Fill in the short form</li>
          <li>Or, faster: tap Check in in the gym app</li>
        </ol>
        <p className="text-muted-foreground">No phone? Staff can check them in by name.</p>
      </CustomPanel>
    </div>
  );
};

export default CustomRenewDone;
