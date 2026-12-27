import Link from 'next/link';
import { Info } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { SIGN_IN_PATH } from '@/lib/sign-in-paths';

const CustomPasswordLinkRequested = () => (
  <div className="flex flex-col gap-6">
    <Alert>
      <Info aria-hidden="true" />
      <AlertTitle>Request received</AlertTitle>
      <AlertDescription>
        If those details match an active account, its contact number gets a text with a link to set a password. The link
        works once and ends after 24 hours.
      </AlertDescription>
    </Alert>
    <Button asChild className="w-full">
      <Link href={SIGN_IN_PATH} prefetch={false}>
        Back to sign in
      </Link>
    </Button>
  </div>
);

export default CustomPasswordLinkRequested;
