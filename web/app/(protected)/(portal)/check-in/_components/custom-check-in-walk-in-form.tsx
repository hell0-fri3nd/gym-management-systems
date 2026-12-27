'use client';

import { type SubmitEvent, useState, useTransition } from 'react';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPeso } from '@/lib/format';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type DayPass, walkInGuestSchema, type WalkInInput } from '@/types/check-in';

import { useDayPassChoice } from '../_lib/use-day-pass-choice';
import CustomCheckInConsent from './custom-check-in-consent';
import CustomCheckInDayPassFields from './custom-check-in-day-pass-fields';

type CustomCheckInWalkInFormProps = {
  dayPasses: DayPass[];
  onSubmit: (input: WalkInInput) => Promise<ActionFailure | null>;
};

type FieldErrors = Partial<Record<string, string>>;

const EMPTY_VALUES = { email: '', name: '', contact_number: '', has_consented: false };

const readFieldErrors = ({ fieldErrors = {} }: ActionFailure): FieldErrors =>
  Object.fromEntries(Object.entries(fieldErrors).map(([field, message]) => [field.replace(/^guest\./, ''), message]));

const CustomCheckInWalkInForm = ({ dayPasses, onSubmit }: CustomCheckInWalkInFormProps) => {
  const choice = useDayPassChoice(dayPasses);
  const [values, setValues] = useState(EMPTY_VALUES);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isPending, startTransition] = useTransition();
  const { dayPass, method } = choice;

  const parsed = walkInGuestSchema.safeParse(values);
  const typedErrors: FieldErrors = hasSubmitted && parsed.error ? getFieldErrors(parsed.error) : {};
  const errors: FieldErrors = { ...(failure && readFieldErrors(failure)), ...typedErrors };

  const handleChange = (change: Partial<typeof EMPTY_VALUES>) => {
    setFailure(null);
    setValues((current) => ({ ...current, ...change }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!parsed.success || !dayPass || isPending) return;

    const guest = { ...values, has_consented: parsed.data.has_consented };

    startTransition(async () => {
      setFailure(await onSubmit({ guest, sale: { package_id: dayPass.id, method } }));
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <CustomField
        id="walk-in-email"
        label="Email"
        hint="The email says who they are the next time they come."
        error={errors.email}
      >
        <Input
          type="email"
          autoComplete="off"
          autoCapitalize="none"
          value={values.email}
          onChange={(event) => handleChange({ email: event.target.value })}
        />
      </CustomField>
      <CustomField id="walk-in-name" label="Full name" error={errors.name}>
        <Input
          autoComplete="off"
          value={values.name}
          onChange={(event) => handleChange({ name: event.target.value })}
        />
      </CustomField>
      <CustomField id="walk-in-contact" label="Contact number (optional)" error={errors.contact_number}>
        <Input
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          value={values.contact_number}
          onChange={(event) => handleChange({ contact_number: event.target.value })}
        />
      </CustomField>
      <CustomCheckInDayPassFields choice={choice} />
      <CustomCheckInConsent
        isChecked={values.has_consented}
        error={errors.has_consented}
        onChange={(has_consented) => handleChange({ has_consented })}
      />
      {failure && <CustomFormMessage message={failure.error} />}
      <Button type="submit" disabled={isPending || !dayPass} className="w-full">
        {isPending ? 'Saving…' : `Record ${dayPass ? formatPeso(dayPass.price) : 'day pass'} and check in`}
      </Button>
    </form>
  );
};

export default CustomCheckInWalkInForm;
