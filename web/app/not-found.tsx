import Link from 'next/link';
import { SearchX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <main className="flex flex-1 items-center justify-center p-4">
    <CustomEmptyState
      isPage
      icon={SearchX}
      title="Page not found"
      hint="The link may be old, or the page is not built yet."
      action={
        <Button asChild>
          <Link href="/dashboard">Go to dashboard</Link>
        </Button>
      }
    />
  </main>
);

export default NotFound;
