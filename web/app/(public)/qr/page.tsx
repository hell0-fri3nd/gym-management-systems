import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { LogOut } from 'lucide-react';

import { gymQrData } from '@/data/gym-qr';
import { readDisplayToken } from '@/lib/display-token';
import { requireRole } from '@/lib/session';

import CustomLiveQr from '../_components/custom-live-qr';
import CustomQrFrame from '../_components/custom-qr-frame';
import CustomQrStart from '../_components/custom-qr-start';

export const metadata: Metadata = { title: 'Check in or out' };

const STEPS = ['Scan this with your phone camera', 'Fill in the short form', 'Guests, pay at the desk'] as const;

const getAttendAddress = (requestHeaders: Headers) => {
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host') ?? '';
  const protocol = requestHeaders.get('x-forwarded-proto')?.split(',').at(0) ?? 'http';

  return `${protocol}://${host}/attend`;
};

const findQr = async () => {
  const displayToken = await readDisplayToken();

  return displayToken ? gymQrData.find(displayToken) : null;
};

const QrPage = async () => {
  const [requestHeaders, qr] = await Promise.all([headers(), findQr()]);

  if (!qr) {
    await requireRole('/qr');

    return (
      <CustomQrFrame>
        <CustomQrStart />
      </CustomQrFrame>
    );
  }

  return (
    <CustomQrFrame footer="Members can also check in from the gym app. No phone? Ask the staff.">
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-center justify-items-center gap-12 md:grid-cols-2">
        <CustomLiveQr key={qr.code} address={getAttendAddress(requestHeaders)} firstQr={qr} />
        <div className="flex flex-col gap-8">
          <h1 className="text-5xl font-semibold tracking-tight">Check in or out here</h1>
          <ol className="flex flex-col gap-5">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-4 text-xl">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-chart-1 text-lg font-semibold text-primary-foreground"
                >
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-3 text-muted-foreground">
            <LogOut aria-hidden="true" className="size-5 shrink-0" />
            Leaving? Scan again to check out.
          </p>
        </div>
      </div>
    </CustomQrFrame>
  );
};

export default QrPage;
