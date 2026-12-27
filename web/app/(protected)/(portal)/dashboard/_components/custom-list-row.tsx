import type { ReactNode } from 'react';

type CustomListRowProps = {
  title: string;
  detail: string;
  children?: ReactNode;
};

const CustomListRow = ({ title, detail, children }: CustomListRowProps) => (
  <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 text-sm">
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="font-medium wrap-break-word">{title}</p>
      <p className="text-muted-foreground">{detail}</p>
    </div>
    {children}
  </li>
);

export default CustomListRow;
