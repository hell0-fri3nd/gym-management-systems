'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';

import CustomPackagePicker from '@/components/custom/custom-package-picker';
import { Button } from '@/components/ui/button';
import type { Member } from '@/types/member';
import type { Package } from '@/types/package';

import CustomRenewMember from './custom-renew-member';

type CustomRenewPackageProps = {
  member: Member;
  packages: Package[];
  packageId: string;
  onPackageChange: (packageId: string) => void;
  startsOn: string;
  onStartsOnChange: (startsOn: string) => void;
  earliestStart: string;
  startsError?: string;
  endsOn?: string;
  onContinue: () => void;
};

const EXPIRED_HINT =
  "Today, because the last membership already ended. For a member who hasn't expired yet, it starts the day after the current one ends, so no days are lost.";
const CURRENT_HINT = 'The day after the current membership ends, so no days are lost.';

const CustomRenewPackage = ({
  member,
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
      <CustomRenewMember member={member} />
      <CustomPackagePicker
        {...pickerProps}
        lastPackageId={member.package_id}
        startsHint={member.status === 'expired' ? EXPIRED_HINT : CURRENT_HINT}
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
