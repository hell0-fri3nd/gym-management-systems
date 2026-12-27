'use client';

import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { formatPhone } from '@/lib/format';
import { contactNumberSchema, getFieldErrors } from '@/lib/validation';
import { type Member, type MemberDetails, memberDetailsSchema } from '@/types/member';

import CustomDetailField from '../../_components/custom-detail-field';
import CustomPhotoButton from '../../_components/custom-photo-button';
import CustomPhotoTile from '../../_components/custom-photo-tile';
import { focusFirstError } from '../../_lib/focus-first-error';

type CustomEditDetailsFormProps = {
  member: Member;
  onSave: (details: MemberDetails) => void;
};

const CustomEditDetailsForm = ({ member, onSave }: CustomEditDetailsFormProps) => {
  const [values, setValues] = useState<MemberDetails>({
    full_name: member.full_name,
    contact_number: formatPhone(member.contact_number),
    email: member.email,
    birth_date: member.birth_date,
    emergency_contact_name: member.emergency_contact_name,
    emergency_contact_number: formatPhone(member.emergency_contact_number),
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const result = memberDetailsSchema.safeParse(values);
  const currentErrors = result.success ? {} : getFieldErrors(result.error);
  const contactNumber = contactNumberSchema.safeParse(values.contact_number);
  const hasNewNumber = contactNumber.success && contactNumber.data !== member.contact_number;

  const handleChange = (name: keyof MemberDetails, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!result.success) {
      focusFirstError(event.currentTarget, currentErrors);
      return;
    }

    onSave(result.data);
  };

  const fieldProps = { values, errors: hasSubmitted ? currentErrors : {}, onChange: handleChange };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <CustomPhotoTile name={member.full_name} />
        <CustomPhotoButton label="Retake photo" />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CustomDetailField {...fieldProps} name="full_name" label="Full name" className="md:col-span-2" />
        <CustomDetailField {...fieldProps} name="contact_number" label="Contact number" />
        <CustomDetailField {...fieldProps} name="email" label="Email" />
        <CustomDetailField {...fieldProps} name="birth_date" label="Birth date" />
        <CustomDetailField {...fieldProps} name="emergency_contact_name" label="Emergency contact name" />
        <CustomDetailField {...fieldProps} name="emergency_contact_number" label="Emergency contact number" />
      </div>
      <div aria-live="polite">
        {hasNewNumber && (
          <p className="rounded-xl bg-muted p-4 text-sm">
            The contact number changes from {formatPhone(member.contact_number)}. Reminders and sign-in will use the new
            number. The change is saved with your name.
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit">Save changes</Button>
      </div>
    </form>
  );
};

export default CustomEditDetailsForm;
