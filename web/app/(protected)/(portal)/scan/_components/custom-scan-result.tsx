import type { ReactNode } from 'react';
import Link from 'next/link';
import { CircleCheck, CircleX, LogOut } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';
import { formatDate, formatLongDate, formatPeso, formatShortDate } from '@/lib/format';
import type { ScanResult } from '@/types/visit';

import CustomVisitDuration from '@/components/custom/custom-visit-duration';
import CustomVisitTime from '@/components/custom/custom-visit-time';

type CustomScanResultProps = {
  result: ScanResult;
};

type ScanResultContent = {
  icon: ReactNode;
  title: string;
  detail: ReactNode;
  items: { label: string; value: string }[];
  hint: string;
};

const focusOnMount = (heading: HTMLHeadingElement | null) => heading?.focus();

const getContent = (result: ScanResult): ScanResultContent => {
  if (result.outcome === 'membership_ended') {
    return {
      icon: <CircleX aria-hidden="true" className="size-12 text-destructive" />,
      title: 'You’re not checked in',
      detail: `Your membership ended on ${formatDate(result.ended_on, { month: 'long', day: 'numeric' })}.`,
      items: [],
      hint: `Go to the front desk. Renew with cash or GCash, or pay ${formatPeso(result.day_pass_price)} for a day pass, and staff check you in.`,
    };
  }

  const visits = { label: 'Visits this month', value: `${result.visits_this_month}` };

  if (result.outcome === 'checked_out') {
    return {
      icon: <LogOut aria-hidden="true" className="size-12" />,
      title: 'You’re checked out',
      detail: (
        <>
          <CustomVisitTime at={result.checked_out_at} />. You were here <CustomVisitDuration minutes={result.minutes} />.
        </>
      ),
      items: [visits],
      hint: 'See you next time.',
    };
  }

  return {
    icon: <CircleCheck aria-hidden="true" className="size-12 text-active" />,
    title: 'You’re checked in',
    detail: (
      <>
        <CustomVisitTime at={result.checked_in_at} />, {formatLongDate(result.date)}
      </>
    ),
    items: [
      {
        label: 'Membership',
        value: `${result.membership_name}, until ${formatShortDate(result.membership_ends_on)}`,
      },
      visits,
    ],
    hint: `Leaving later? Scan the same QR again to check out. Your membership ends in ${result.days_left} days, so renew at the front desk.`,
  };
};

const CustomScanResult = ({ result }: CustomScanResultProps) => {
  const { icon, title, detail, items, hint } = getContent(result);

  return (
    <CustomPanel className="gap-6">
      {icon}
      <div className="flex flex-col gap-1">
        <h2 ref={focusOnMount} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
      {items.length > 0 && <CustomDetailList items={items} />}
      <p className="text-sm text-muted-foreground">{hint}</p>
      <Button asChild className="w-full">
        <Link href="/dashboard">Back to home</Link>
      </Button>
    </CustomPanel>
  );
};

export default CustomScanResult;
