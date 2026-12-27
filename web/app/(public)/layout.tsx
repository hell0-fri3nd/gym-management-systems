import type { ReactNode } from 'react';

type PublicLayoutProps = {
  children: ReactNode;
};

const PublicLayout = ({ children }: PublicLayoutProps) => <main className="flex flex-1 flex-col">{children}</main>;

export default PublicLayout;
