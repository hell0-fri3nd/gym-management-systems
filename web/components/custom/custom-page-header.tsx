import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

type CustomPageHeaderProps = {
  title: string;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
};

const CustomPageHeader = ({ title, description, back, actions }: CustomPageHeaderProps) => (
  <header className="flex flex-col gap-4">
    {back && (
      <Link
        href={back.href}
        className="relative after:absolute after:inset-x-0 after:-inset-y-2.5 flex min-h-6 w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {back.label}
      </Link>
    )}
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight wrap-break-word">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-col gap-3 md:flex-row md:justify-end">
          {actions}
        </div>
      )}
    </div>
  </header>
);

export default CustomPageHeader;
