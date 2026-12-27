'use client';

import { WifiOff } from 'lucide-react';

import { formatGymTime } from '@/lib/clock';
import type { GymQr } from '@/types/gym-qr';

import { useGymQr } from '../_lib/use-gym-qr';
import { useWakeLock } from '../_lib/use-wake-lock';
import CustomGymQr from './custom-gym-qr';

type CustomLiveQrProps = {
  address: string;
  firstQr: GymQr;
};

const CustomLiveQr = ({ address, firstQr }: CustomLiveQrProps) => {
  const { qr, isConnected } = useGymQr(firstQr);

  useWakeLock();

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CustomGymQr address={address} code={qr.code} />
      {isConnected && (
        <p className="text-center text-sm text-muted-foreground tabular-nums">
          New code at {formatGymTime(qr.changes_at)}
        </p>
      )}
      <p role="status" className="flex items-center justify-center gap-2 text-center text-sm text-expiring empty:hidden">
        {!isConnected && (
          <>
            <WifiOff aria-hidden="true" className="size-5 shrink-0" />
            No connection. Trying again. Ask the staff to check you in.
          </>
        )}
      </p>
    </div>
  );
};

export default CustomLiveQr;
