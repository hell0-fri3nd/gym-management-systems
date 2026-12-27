import Link from 'next/link';
import { CircleCheck } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';
import { formatDate, formatPeso, formatPhone, SAMPLE_TODAY } from '@/lib/format';
import type { MemberRegistration } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

type CustomRegisterDoneProps = {
  registration: MemberRegistration;
  selectedPackage: Package;
  startsOn: string;
  endsOn: string;
  method: PaymentMethod;
  receiverName: string;
  onRestart: () => void;
};

const SAMPLE_ACCOUNT_NUMBER = 'GYM-00413';

const METHOD_LABELS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

const formatFullDate = (date: string) => formatDate(date, { month: 'long', day: 'numeric', year: 'numeric' });

const CustomRegisterDone = ({
  registration,
  selectedPackage,
  startsOn,
  endsOn,
  method,
  receiverName,
  onRestart,
}: CustomRegisterDoneProps) => {
  const fullName = registration.full_name.trim();
  const contactNumber = formatPhone(registration.contact_number.replace(/\D/g, ''));
  const period =
    startsOn > SAMPLE_TODAY
      ? `${formatFullDate(startsOn)} to ${formatFullDate(endsOn)}`
      : `active until ${formatFullDate(endsOn)}`;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <CircleCheck aria-hidden="true" className="size-9 text-active" />
        <h2 className="text-2xl font-semibold tracking-tight wrap-break-word">{fullName} is now a member</h2>
        <CustomDetailList
          className="font-medium"
          items={[
            { label: 'Account number', value: SAMPLE_ACCOUNT_NUMBER },
            { label: 'Membership', value: `${selectedPackage.name}, ${period}` },
            {
              label: 'Paid',
              value: `${formatPeso(selectedPackage.price)} ${METHOD_LABELS[method]}, received by ${receiverName}`,
            },
          ]}
        />
        <p className="text-sm text-muted-foreground">
          {fullName.split(/\s+/).at(0)} can sign in with their contact number. A text with a link to set their password
          was sent to {contactNumber}.
        </p>
        <div className="flex flex-col gap-2 md:flex-row">
          <Button asChild>
            <Link href="/check-in">Check in now</Link>
          </Button>
          <Button variant="secondary" onClick={onRestart}>
            Register another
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

export default CustomRegisterDone;
