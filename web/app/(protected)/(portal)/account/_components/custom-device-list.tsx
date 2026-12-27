'use client';

import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';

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
};

const CustomDeviceList = ({ devices: initialDevices }: CustomDeviceListProps) => {
  const [devices, setDevices] = useState(initialDevices);
  const hasOtherDevices = devices.some((device) => !device.is_current);

  const handleConfirm = () => {
    setDevices(devices.filter((device) => device.is_current));
    toast.success('Signed out everywhere else', { description: 'You are still signed in on this device.' });
  };

  return (
    <CustomSection title="Signed in on">
      <ul className="flex flex-col divide-y border-t text-sm">
        {devices.map((device) => (
          <li key={device.id} className="flex items-center justify-between gap-4 py-3.5">
            <span className="min-w-0 font-medium wrap-break-word">{device.name}</span>
            <span className="shrink-0 text-muted-foreground">{device.last_seen_label}</span>
          </li>
        ))}
      </ul>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="secondary" disabled={!hasOtherDevices} className="w-full md:w-fit">
            <LogOut aria-hidden="true" />
            Sign out everywhere else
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
