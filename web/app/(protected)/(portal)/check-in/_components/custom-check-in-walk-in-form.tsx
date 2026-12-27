'use client';

import { type FormEvent, useState } from 'react';
import { z } from 'zod';

import CustomField from '@/components/custom/custom-field';
import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { contactNumberSchema, getFieldErrors, requiredTextSchema } from '@/lib/validation';
import type { KnownGuest } from '@/types/check-in';
import type { PaymentMethod } from '@/types/payment-method';

import type { DayPassGuest } from '../_lib/use-check-in';

type CustomCheckInWalkInFormProps = {
  dayPassPrice: string;
  knownGuests: KnownGuest[];
  openNumbers: string[];
  onSubmit: (guest: DayPassGuest, method: PaymentMethod) => void;
};

const EMPTY_VALUES = { contact_number: '', name: '', email: '', has_agreed: false };

const createWalkInSchema = (openNumbers: string[]) =>
  z.object({
    contact_number: contactNumberSchema.refine((value) => !openNumbers.includes(value), {
      message: 'This number is already checked in. Check them out first.',
    }),
    name: requiredTextSchema('Enter their full name.'),
    email: z.union([z.literal(''), z.email()], { error: 'Enter a full email, like name@example.com.' }),
    has_agreed: z.literal(true, { error: 'Ask them to agree to the privacy notice first.' }),
  });

const CustomCheckInWalkInForm = ({
  dayPassPrice,
  knownGuests,
  openNumbers,
  onSubmit,
}: CustomCheckInWalkInFormProps) => {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const parsed = createWalkInSchema(openNumbers).safeParse({ ...values, email: values.email.trim() });
  const errors: Record<string, string | undefined> = hasSubmitted && parsed.error ? getFieldErrors(parsed.error) : {};

  const handleContactChange = (contactNumber: string) => {
    const digits = contactNumber.replace(/\D/g, '');
    const guest = knownGuests.find((known) => known.contact_number === digits);

    setValues({ ...values, contact_number: contactNumber, name: guest?.name ?? values.name });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!parsed.success) {
      setHasSubmitted(true);
      return;
    }

    setHasSubmitted(false);
    onSubmit({ name: parsed.data.name, contactNumber: parsed.data.contact_number, person: 'guest' }, method);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <p className="flex justify-between gap-4 rounded-xl bg-muted p-4 text-sm font-medium">
        <span>Day pass</span>
        <span className="font-semibold tabular-nums">{dayPassPrice}</span>
      </p>
      <CustomField
        id="walk-in-contact"
        label="Contact number"
        hint="Type this first. If they've been here before, the name fills in by itself."
        error={errors.contact_number}
      >
        <Input
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          value={values.contact_number}
          onChange={(event) => handleContactChange(event.target.value)}
        />
      </CustomField>
      <CustomField id="walk-in-name" label="Full name" error={errors.name}>
        <Input
          autoComplete="off"
          value={values.name}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
        />
      </CustomField>
      <CustomField id="walk-in-email" label="Email (optional)" error={errors.email}>
        <Input
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={(event) => setValues({ ...values, email: event.target.value })}
        />
      </CustomField>
      <CustomPaymentMethod value={method} onChange={setMethod} />
      <div className="flex flex-col gap-2">
        <label htmlFor="walk-in-consent" className="flex min-h-11 cursor-pointer gap-3 text-sm text-muted-foreground">
          <Checkbox
            id="walk-in-consent"
            checked={values.has_agreed}
            onCheckedChange={(checked) => setValues({ ...values, has_agreed: checked === true })}
            aria-invalid={errors.has_agreed ? true : undefined}
            aria-describedby={errors.has_agreed ? 'walk-in-consent-error' : undefined}
            className="mt-0.5"
          />
          Agreed to the privacy notice. Walk-in details are kept only for the gym&apos;s records.
        </label>
        {errors.has_agreed && (
          <p id="walk-in-consent-error" className="text-xs text-destructive">
            {errors.has_agreed}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full">
        Record {dayPassPrice} and check in
      </Button>
    </form>
  );
};

export default CustomCheckInWalkInForm;
