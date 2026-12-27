import Link from 'next/link';

import { Button } from '@/components/ui/button';

type CustomSkipLinkProps = {
  href: string;
};

const CustomSkipLink = ({ href }: CustomSkipLinkProps) => (
  <Button variant="ghost" asChild>
    <Link href={href}>Skip for now</Link>
  </Button>
);

export default CustomSkipLink;
