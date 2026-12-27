import type { ReactNode } from 'react';

import CustomInitials from '@/components/custom/custom-initials';
import CustomStatusBadge, { type StatusTone } from '@/components/custom/custom-status-badge';

type CustomCheckInPersonProps = {
  name: string;
  detail: string;
  tone: StatusTone;
  status: string;
  onOpen?: () => void;
  children?: ReactNode;
};

const CustomCheckInPerson = ({ name, detail, tone, status, onOpen, children }: CustomCheckInPersonProps) => (
  <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 border-t py-4 md:max-lg:grid-cols-[auto_minmax(0,1fr)_auto] xl:grid-cols-[auto_minmax(0,1fr)_auto]">
    <CustomInitials name={name} size="lg" />
    <div className="flex min-w-0 flex-col items-start gap-0.5">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="-my-3 flex min-h-11 max-w-full items-center rounded-lg text-left text-sm font-medium wrap-break-word underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {name}
        </button>
      ) : (
        <p className="max-w-full text-sm font-medium wrap-break-word">{name}</p>
      )}
      <p className="text-sm text-muted-foreground">{detail}</p>
      <CustomStatusBadge tone={tone} label={status} appearance="plain" className="shrink justify-start font-medium" />
    </div>
    {children && (
      <div className="col-start-2 flex gap-2 *:flex-1 md:max-lg:col-start-3 md:max-lg:*:flex-none xl:col-start-3 xl:*:flex-none">
        {children}
      </div>
    )}
  </li>
);

export default CustomCheckInPerson;
