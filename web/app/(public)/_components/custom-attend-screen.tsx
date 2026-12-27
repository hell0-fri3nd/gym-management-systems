import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';

type CustomAttendScreenProps = {
  icon?: ReactNode;
  isWaiting?: boolean;
  title: string;
  detail: ReactNode;
  name?: string;
  message: string;
  children: ReactNode;
};

const focusOnMount = (heading: HTMLHeadingElement | null) => heading?.focus();

const CustomAttendScreen = ({
  icon,
  isWaiting = false,
  title,
  detail,
  name,
  message,
  children,
}: CustomAttendScreenProps) => (
  <section className="flex flex-col gap-6">
    {icon}
    {isWaiting && (
      <p className="flex w-fit items-center gap-2 rounded-full bg-expiring-muted px-3 py-1.5 text-sm font-medium text-expiring">
        <Clock aria-hidden="true" className="size-4 shrink-0" />
        Waiting for the front desk
      </p>
    )}
    <div className="flex flex-col gap-1">
      <h1 ref={focusOnMount} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none">
        {title}
      </h1>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
    <div className="flex flex-col gap-1 rounded-2xl bg-muted p-5">
      {name && <p className="font-semibold wrap-break-word">{name}</p>}
      <p className="text-muted-foreground wrap-break-word">{message}</p>
    </div>
    {children}
  </section>
);

export default CustomAttendScreen;
