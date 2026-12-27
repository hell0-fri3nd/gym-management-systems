import { type FormEvent, useState } from 'react';
import Link from 'next/link';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { formatLongDate } from '@/lib/format';

type CustomAttendFormProps = {
  date: string;
  shouldFocus: boolean;
  onCheckIn: (email: string, name: string) => void;
};

const FIELD_ORDER = ['email', 'full_name', 'contact_number', 'has_consent'] as const;

const parseForm = async (form: HTMLFormElement) => {
  const values = Object.fromEntries(new FormData(form));
  const [{ attendFormSchema }, { getFieldErrors }] = await Promise.all([
    import('@/types/visit'),
    import('@/lib/validation'),
  ]);
  const result = attendFormSchema.safeParse(values);

  if (result.success) return { data: result.data, errors: {} };

  return { data: null, errors: getFieldErrors(result.error) };
};

const CustomAttendForm = ({ date, shouldFocus, onCheckIn }: CustomAttendFormProps) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    const form = event.currentTarget;
    setIsPending(true);

    try {
      const { data, errors: nextErrors } = await parseForm(form);
      setErrors(nextErrors);

      if (data) {
        onCheckIn(data.email, data.full_name);
        return;
      }

      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
      if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    } catch {
      setErrors({ form: 'Couldn’t check you in. Check your connection, then try again.' });
    }

    setIsPending(false);
  };

  const handleChange = async (event: FormEvent<HTMLFormElement>) => {
    if (!FIELD_ORDER.some((field) => errors[field])) return;

    const { errors: nextErrors } = await parseForm(event.currentTarget);
    setErrors(nextErrors);
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Check in</h1>
        <p className="text-sm text-muted-foreground">{formatLongDate(date)}</p>
      </div>
      <form method="post" noValidate onSubmit={handleSubmit} onChange={handleChange} className="flex flex-col gap-5">
        <CustomField id="email" label="Email" hint="Members, use the email on your account." error={errors.email}>
          <Input name="email" type="email" autoComplete="email" autoCapitalize="none" autoFocus={shouldFocus} />
        </CustomField>
        <CustomField id="full_name" label="Full name" error={errors.full_name}>
          <Input name="full_name" autoComplete="name" />
        </CustomField>
        <CustomField id="contact_number" label="Contact number (optional)" error={errors.contact_number}>
          <Input name="contact_number" type="tel" inputMode="numeric" autoComplete="tel" />
        </CustomField>
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3">
            <Checkbox
              id="has_consent"
              name="has_consent"
              className="mt-0.5 size-5"
              aria-invalid={errors.has_consent ? true : undefined}
              aria-describedby={errors.has_consent ? 'has_consent-message' : undefined}
            />
            <label htmlFor="has_consent" className="text-sm text-muted-foreground">
              I agree to the <span className="font-medium text-foreground">privacy notice</span>. My details are used
              only for the gym&apos;s records.
            </label>
          </div>
          {errors.has_consent && (
            <p id="has_consent-message" className="text-xs text-destructive">
              {errors.has_consent}
            </p>
          )}
        </div>
        {errors.form && (
          <p role="alert" className="text-sm text-destructive">
            {errors.form}
          </p>
        )}
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? 'Checking in…' : 'Check in'}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Members can also check in from the gym app.{' '}
        <Link href="/sign-in" className="inline-block min-h-6 font-medium text-foreground underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </section>
  );
};

export default CustomAttendForm;
