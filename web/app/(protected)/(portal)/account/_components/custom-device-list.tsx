'use client';

import { type ReactNode, useTransition } from 'react';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';

import { endOtherSessions } from '@/actions/account';
import CustomSection from '@/components/custom/custom-section';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { Device } from '@/types/account';

type CustomDeviceListProps = {
  devices: Device[];
  hasOtherDevices: boolean;
  children?: ReactNode;
};

const CustomDeviceList = ({ devices, hasOtherDevices, children }: CustomDeviceListProps) => {
  const [isEnding, startEnding] = useTransition();

  const handleConfirm = () =>
    startEnding(async () => {
      const failure = await endOtherSessions();

      if (failure) {
        toast.error("Couldn't sign out your other devices", { description: failure.error, duration: Infinity });
        return;
      }

      toast.success('Signed out everywhere else', { description: 'You are still signed in on this device.' });
    });

  return (
    <CustomSection title="Signed in on" description="Sign-ins of the last 7 days that were not ended from here.">
      <ul aria-label="Devices" className="flex flex-col divide-y border-t text-sm">
        {devices.map((device) => (
          <li key={device.id} className="flex items-center justify-between gap-4 py-3.5">
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-medium wrap-break-word">{device.name}</span>
              {device.is_current && <span className="text-xs text-muted-foreground">This device</span>}
            </span>
            <span className="shrink-0 text-muted-foreground tabular-nums">{device.signed_in_label}</span>
          </li>
        ))}
      </ul>
      {children}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="secondary" disabled={!hasOtherDevices || isEnding} className="w-full md:w-fit">
            <LogOut aria-hidden="true" />
            {isEnding ? 'Signing out…' : 'Sign out everywhere else'}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out everywhere else?</AlertDialogTitle>
            <AlertDialogDescription>
              Your other devices will need your password to sign in again. This device stays signed in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Sign out everywhere else</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {!hasOtherDevices && <p className="text-xs text-muted-foreground">No other device is signed in.</p>}
    </CustomSection>
  );
};

export default CustomDeviceList;
