import { type FormEvent, useState, useTransition } from 'react';
import Link from 'next/link';

import { sendAttendForm } from '@/actions/attend';
import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { formatLongDate } from '@/lib/format';

type CustomAttendFormProps = {
  date: string;
  qrCode?: string;
  shouldFocus: boolean;
};

type FieldErrors = Partial<Record<string, string>>;

const FIELD_ORDER = ['email', 'name', 'contact_number', 'has_consented'] as const;
const NO_ANSWER = 'Couldn’t check you in. Check your connection, then try again.';

const focusFirstInvalid = (errors: FieldErrors) => {
  const firstInvalid = FIELD_ORDER.find((field) => errors[field]);

  if (firstInvalid) document.getElementById(firstInvalid)?.focus();
};

const findErrors = async (form: HTMLFormElement): Promise<FieldErrors> => {
  const [{ attendFormSchema }, { getFieldErrors }] = await Promise.all([
    import('@/types/visit'),
    import('@/lib/validation'),
  ]);
  const result = attendFormSchema.safeParse(Object.fromEntries(new FormData(form)));

  return result.success ? {} : getFieldErrors(result.error);
};

const CustomAttendForm = ({ date, qrCode, shouldFocus }: CustomAttendFormProps) => {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isPending, startTransition] = useTransition();

  const send = async (form: HTMLFormElement) => {
    try {
      const typedErrors = await findErrors(form);

      setErrors(typedErrors);
      if (Object.keys(typedErrors).length > 0) return focusFirstInvalid(typedErrors);

      const failure = await sendAttendForm(new FormData(form));

      if (failure) setErrors({ ...failure.fieldErrors, form: failure.error });
    } catch {
      setErrors({ form: NO_ANSWER });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    const form = event.currentTarget;
    startTransition(() => send(form));
  };

  const handleChange = async (event: FormEvent<HTMLFormElement>) => {
    if (!FIELD_ORDER.some((field) => errors[field])) return;

    setErrors(await findErrors(event.currentTarget));
  };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Check in</h1>
        <p className="text-sm text-muted-foreground">{formatLongDate(date)}</p>
      </div>
      <form method="post" noValidate onSubmit={handleSubmit} onChange={handleChange} className="flex flex-col gap-5">
        {qrCode && <input type="hidden" name="qr_code" value={qrCode} />}
        <CustomField id="email" label="Email" hint="Members, use the email on your account." error={errors.email}>
          <Input name="email" type="email" autoComplete="email" autoCapitalize="none" autoFocus={shouldFocus} />
        </CustomField>
        <CustomField id="name" label="Full name" error={errors.name}>
          <Input name="name" autoComplete="name" />
        </CustomField>
        <CustomField id="contact_number" label="Contact number (optional)" error={errors.contact_number}>
          <Input name="contact_number" type="tel" inputMode="numeric" autoComplete="tel" />
        </CustomField>
        <div className="flex flex-col gap-2">
          <div className="flex items-start gap-3">
            <Checkbox
              id="has_consented"
              name="has_consented"
              className="mt-0.5 size-5"
              aria-invalid={errors.has_consented ? true : undefined}
              aria-describedby={errors.has_consented ? 'has_consented-message' : undefined}
            />
            <label htmlFor="has_consented" className="text-sm text-muted-foreground">
              I agree to the <span className="font-medium text-foreground">privacy notice</span>. My details are used
              only for the gym&apos;s records.
            </label>
          </div>
          {errors.has_consented && (
            <p id="has_consented-message" className="text-xs text-destructive">
              {errors.has_consented}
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
