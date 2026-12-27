import type { Metadata } from 'next';
import { LogOut } from 'lucide-react';

import CustomLogoMark from '@/components/custom/custom-logo-mark';
import { visitData } from '@/data/visit';

import CustomGymQr from '../_components/custom-gym-qr';
import CustomVisitTime from '@/components/custom/custom-visit-time';

export const metadata: Metadata = { title: 'Check in or out' };

const STEPS = ['Scan this with your phone camera', 'Fill in the short form', 'Guests, pay at the desk'] as const;

const QrPage = async () => {
  const time = await visitData.getScreenTime();

  return (
    <div className="dark flex min-h-svh flex-col justify-between gap-8 bg-background p-6 text-foreground md:p-12">
      <header className="flex items-center justify-between gap-4">
        <p className="flex items-center gap-3 text-lg font-semibold">
          <CustomLogoMark />
          Gym Management System
        </p>
        <p className="shrink-0 text-muted-foreground tabular-nums">
          <CustomVisitTime at={time} />
        </p>
      </header>
      <div className="mx-auto grid w-full max-w-4xl grid-cols-1 items-center justify-items-center gap-12 md:grid-cols-2">
        <CustomGymQr />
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
      <p className="text-center text-muted-foreground">
        Members can also check in from the gym app. No phone? Ask the staff.
      </p>
    </div>
  );
};

export default QrPage;
