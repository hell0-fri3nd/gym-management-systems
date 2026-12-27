import type { ReactNode } from 'react';
import Link from 'next/link';

type CustomSectionLinkProps = {
  href: string;
  children: ReactNode;
};

const CustomSectionLink = ({ href, children }: CustomSectionLinkProps) => (
  <Link href={href} className="relative after:absolute after:inset-x-0 after:-inset-y-2.5 inline-flex min-h-6 items-center underline-offset-4 hover:text-foreground hover:underline">
    {children}
  </Link>
);

export default CustomSectionLink;
