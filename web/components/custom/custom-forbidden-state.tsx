import Link from 'next/link';
import { Lock } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';

const CustomForbiddenState = () => (
  <CustomEmptyState
    isPage
    icon={Lock}
    title="You can't open this page"
    hint="It isn't part of your role. Ask an Admin if you need it."
    action={
      <Button asChild>
        <Link href="/dashboard">Go to dashboard</Link>
      </Button>
    }
  />
);

export default CustomForbiddenState;
