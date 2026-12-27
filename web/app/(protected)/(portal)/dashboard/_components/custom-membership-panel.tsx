import Link from 'next/link';
import { ScanLine } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';

type CustomMembershipPanelProps = {
  title: string;
  statusLabel: string;
};

const CustomMembershipPanel = ({ title, statusLabel }: CustomMembershipPanelProps) => (
  <CustomPanel className="gap-6">
    <div className="flex flex-col items-start gap-2">
      <CustomStatusBadge appearance="plain" tone="expiring" label={statusLabel} />
      <p className="text-xl font-semibold tracking-tight">{title}</p>
    </div>
    <div className="flex flex-col gap-4 border-t border-foreground/10 pt-6 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 flex-col gap-1 text-sm">
        <p className="font-medium">At the gym?</p>
        <p className="text-muted-foreground">Tap Check in, then scan the QR on the front desk screen.</p>
      </div>
      <Button asChild>
        <Link href="/scan">
          <ScanLine aria-hidden="true" />
          Check in
        </Link>
      </Button>
    </div>
  </CustomPanel>
);

export default CustomMembershipPanel;
