'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';

import CustomPackagePicker from '@/components/custom/custom-package-picker';
import { Button } from '@/components/ui/button';
import type { Package } from '@/types/package';

import type { RenewalMember } from '../_lib/renewal-member';
import CustomRenewMember from './custom-renew-member';

type CustomRenewPackageProps = {
  member: RenewalMember;
  today: string;
  packages: Package[];
  packageId: string;
  onPackageChange: (packageId: string) => void;
  startsOn: string;
  onStartsOnChange: (startsOn: string) => void;
  earliestStart: string;
  lastPackageId?: string;
  startsHint: string;
  startsError?: string;
  endsOn?: string;
  onContinue: () => void;
};

const CustomRenewPackage = ({
  member,
  today,
  startsError,
  endsOn,
  onContinue,
  ...pickerProps
}: CustomRenewPackageProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (startsError) {
      const field = event.currentTarget.elements.namedItem('starts_on');
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    if (endsOn) onContinue();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-8">
      <CustomRenewMember member={member} today={today} />
      <CustomPackagePicker
        {...pickerProps}
        startsError={hasSubmitted ? startsError : undefined}
        endsOn={endsOn}
      />
      <div className="flex flex-col gap-2 md:flex-row">
        <Button type="submit">Continue</Button>
        <Button asChild variant="ghost">
          <Link href={`/members/${member.id}`}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
};

export default CustomRenewPackage;
