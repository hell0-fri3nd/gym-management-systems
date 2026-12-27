'use client';

import { type FormEvent, useState, useTransition } from 'react';

import { updateMember } from '@/actions/member';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { formatPhone } from '@/lib/format';
import { contactNumberSchema, getFieldErrors } from '@/lib/validation';
import { createMemberDetailsSchema, type MemberDetails } from '@/types/member';

import CustomDetailField from '../../_components/custom-detail-field';
import CustomPhotoButton from '../../_components/custom-photo-button';
import CustomPhotoTile from '../../_components/custom-photo-tile';
import { describeFailure } from '../../_lib/describe-failure';
import { focusFirstError } from '../../_lib/focus-first-error';

type CustomEditDetailsFormProps = {
  memberId: string;
  details: MemberDetails;
  today: string;
  onSaved: (name: string) => void;
};

const CustomEditDetailsForm = ({ memberId, details, today, onSaved }: CustomEditDetailsFormProps) => {
  const [values, setValues] = useState<MemberDetails>({
    ...details,
    contact_number: formatPhone(details.contact_number),
    emergency_contact_number: formatPhone(details.emergency_contact_number),
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  const result = createMemberDetailsSchema(today).safeParse(values);
  const currentErrors = result.success ? {} : getFieldErrors(result.error);
  const contactNumber = contactNumberSchema.safeParse(values.contact_number);
  const hasNewNumber = contactNumber.success && contactNumber.data !== details.contact_number;

  const handleChange = (name: keyof MemberDetails, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setError(undefined);

    if (!result.success) {
      focusFirstError(event.currentTarget, currentErrors);
      return;
    }

    startSaving(async () => {
      const failure = await updateMember(memberId, result.data);

      if (failure) {
        setError(describeFailure(failure));
        return;
      }

      onSaved(result.data.name);
    });
  };

  const fieldProps = { values, errors: hasSubmitted ? currentErrors : {}, onChange: handleChange, today };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <CustomPhotoTile name={details.name} />
        <CustomPhotoButton label="Retake photo" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CustomDetailField {...fieldProps} name="name" label="Full name" className="md:col-span-2" />
        <CustomDetailField {...fieldProps} name="contact_number" label="Contact number" />
        <CustomDetailField {...fieldProps} name="email" label="Email" />
        <CustomDetailField {...fieldProps} name="birth_date" label="Birth date" />
        <CustomDetailField {...fieldProps} name="emergency_contact_name" label="Emergency contact name" />
        <CustomDetailField {...fieldProps} name="emergency_contact_number" label="Emergency contact number" />
      </div>
      <div aria-live="polite">
        {hasNewNumber && (
          <p className="rounded-xl bg-muted p-4 text-sm">
            The contact number changes from {formatPhone(details.contact_number)}. Reminders and sign-in will use the new
            number. The change is saved with your name.
          </p>
        )}
      </div>
      {error && <CustomFormMessage message={error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
};

export default CustomEditDetailsForm;
