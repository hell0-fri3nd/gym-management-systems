'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { getFieldErrors } from '@/lib/validation';
import { createMemberRegistrationSchema, type MemberDetails, type MemberRegistration } from '@/types/member';

import CustomDetailField from '../../_components/custom-detail-field';
import CustomPhotoButton from '../../_components/custom-photo-button';
import CustomPhotoTile from '../../_components/custom-photo-tile';
import { focusFirstError } from '../../_lib/focus-first-error';
import CustomConsentField from './custom-consent-field';

type CustomRegisterDetailsProps = {
  values: MemberRegistration;
  today: string;
  onChange: (values: MemberRegistration) => void;
  onContinue: () => void;
};

const CustomRegisterDetails = ({ values, today, onChange, onContinue }: CustomRegisterDetailsProps) => {
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const result = createMemberRegistrationSchema(today).safeParse(values);
  const currentErrors = result.success ? {} : getFieldErrors(result.error);
  const errors: Record<string, string> = hasSubmitted ? currentErrors : {};

  const handleFieldChange = (name: keyof MemberDetails, value: string) => {
    onChange({ ...values, [name]: value });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!result.success) {
      focusFirstError(event.currentTarget, currentErrors);
      return;
    }

    onContinue();
  };

  const fieldProps = { values, errors, onChange: handleFieldChange, today };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-6">
      <div className="flex items-center gap-5">
        <div className="rounded-2xl bg-muted">
          <CustomPhotoTile size="lg" />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <CustomPhotoButton label="Take photo" />
          <p className="text-xs text-muted-foreground">Used at check-in to confirm it&apos;s the member.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2">
        <CustomDetailField {...fieldProps} name="name" label="Full name" className="md:col-span-2" />
        <CustomDetailField
          {...fieldProps}
          name="contact_number"
          label="Contact number"
          hint="For signing in and renewal reminders."
        />
        <CustomDetailField {...fieldProps} name="email" label="Email" hint="For the sign-in link and reminders." />
        <CustomDetailField {...fieldProps} name="birth_date" label="Birth date" />
      </div>
      <fieldset className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold">Emergency contact</legend>
        <CustomDetailField {...fieldProps} name="emergency_contact_name" label="Name" />
        <CustomDetailField {...fieldProps} name="emergency_contact_number" label="Contact number" />
      </fieldset>
      <CustomConsentField
        firstName={values.name.trim().split(/\s+/).at(0) || 'The member'}
        isChecked={values.has_consented}
        onChange={(hasConsented) => onChange({ ...values, has_consented: hasConsented })}
        error={errors.has_consented}
      />
      <div className="flex flex-col gap-2 md:flex-row">
        <Button type="submit">Continue</Button>
        <Button asChild variant="ghost">
          <Link href="/members">Cancel</Link>
        </Button>
      </div>
    </form>
  );
};

export default CustomRegisterDetails;
