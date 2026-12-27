'use client';

import { type FormEvent, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import CustomPackagePicker from '@/components/custom/custom-package-picker';
import { Button } from '@/components/ui/button';
import { SAMPLE_TODAY } from '@/lib/format';
import type { Package } from '@/types/package';

import { focusFirstError } from '../../_lib/focus-first-error';

type CustomRegisterPackageProps = {
  packages: Package[];
  packageId: string;
  onPackageChange: (packageId: string) => void;
  startsOn: string;
  onStartsOnChange: (startsOn: string) => void;
  startsError?: string;
  endsOn?: string;
  onBack: () => void;
  onContinue: () => void;
};

const CustomRegisterPackage = ({
  startsError,
  endsOn,
  onBack,
  onContinue,
  ...pickerProps
}: CustomRegisterPackageProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (startsError) {
      focusFirstError(event.currentTarget, { starts_on: startsError });
      return;
    }

    if (endsOn) onContinue();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-8">
      <CustomPackagePicker
        {...pickerProps}
        earliestStart={SAMPLE_TODAY}
        startsError={hasSubmitted ? startsError : undefined}
        endsOn={endsOn}
      />
      <div className="flex flex-col-reverse gap-2 md:flex-row">
        <Button type="button" variant="secondary" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          Back
        </Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
};

export default CustomRegisterPackage;
