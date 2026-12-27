import Link from 'next/link';
import { CircleCheck } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';
import { formatPeso, formatPhone } from '@/lib/format';
import type { PaymentMethod } from '@/types/payment-method';

import { formatFullDate } from '../../_lib/format-date';
import type { Registered } from '../_lib/use-register';

type CustomRegisterDoneProps = {
  registered: Registered;
  today: string;
  receiverName: string;
  onRestart: () => void;
};

const METHOD_LABELS = { cash: 'cash', gcash: 'GCash' } as const satisfies Record<PaymentMethod, string>;

const CustomRegisterDone = ({ registered, today, receiverName, onRestart }: CustomRegisterDoneProps) => {
  const { member, packageName, startsOn, method } = registered;
  const firstName = member.name.split(/\s+/).at(0);
  const contactNumber = formatPhone(registered.contactNumber.replace(/\D/g, ''));
  const endDate = formatFullDate(member.membership_ends_on);
  const period = startsOn > today ? `${formatFullDate(startsOn)} to ${endDate}` : `active until ${endDate}`;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-6">
        <CircleCheck aria-hidden="true" className="size-9 text-active" />
        <h2 className="text-2xl font-semibold tracking-tight wrap-break-word">{member.name} is now a member</h2>
        <CustomDetailList
          className="font-medium"
          items={[
            { label: 'Account number', value: member.account_number },
            { label: 'Membership', value: `${packageName}, ${period}` },
            {
              label: 'Paid',
              value: `${formatPeso(member.amount)} ${METHOD_LABELS[method]}, received by ${receiverName}`,
            },
          ]}
        />
        <p className="text-sm text-muted-foreground">
          {member.is_password_link_sent
            ? `${firstName} can sign in with their contact number. A text with a link to set their password was sent to ${contactNumber}.`
            : `The text with a link to set their password couldn't be sent to ${contactNumber}. ${firstName} can't sign in until they get one.`}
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
