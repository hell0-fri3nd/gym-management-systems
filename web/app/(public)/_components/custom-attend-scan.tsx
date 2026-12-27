import Link from 'next/link';
import { QrCode, TriangleAlert } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';

type CustomAttendScanProps = {
  hasRefusedQr: boolean;
};

const CustomAttendScan = ({ hasRefusedQr }: CustomAttendScanProps) => (
  <div className="flex flex-1 flex-col justify-center">
    <CustomEmptyState
      isPage
      icon={hasRefusedQr ? TriangleAlert : QrCode}
      title={hasRefusedQr ? 'This QR code is wrong or too old' : 'Scan the gym’s QR to check in'}
      hint={
        hasRefusedQr
          ? 'The code changes every minute. Scan the QR at the front desk again, or ask the staff.'
          : 'Use your phone camera at the front desk. No phone? Ask the staff.'
      }
      action={
        <Button variant="outline" asChild className="mt-3 min-h-11">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      }
    />
  </div>
);

export default CustomAttendScan;
