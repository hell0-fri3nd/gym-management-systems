'use client';

import { type ReactNode, startTransition, useActionState } from 'react';
import { Lock } from 'lucide-react';
import type { z } from 'zod';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import CustomPinInput from '@/components/custom/custom-pin-input';
import { Button } from '@/components/ui/button';
import { useZodForm } from '@/hooks/use-zod-form';
import { cn } from '@/lib/utils';
import { pinChangeSchema, pinSetupSchema } from '@/types/account';
import type { ActionFailure } from '@/types/action';

type CustomPinFormProps = {
  submitLabel: string;
  hasPassword: boolean;
  secondaryAction?: ReactNode;
  onSubmit: (formData: FormData) => Promise<ActionFailure | null>;
};

const CustomPinForm = ({ submitLabel, hasPassword, secondaryAction, onSubmit }: CustomPinFormProps) => {
  const schema: z.ZodType = hasPassword ? pinChangeSchema : pinSetupSchema;
  const [failure, submit, isPending] = useActionState(
    (_state: ActionFailure | null, formData: FormData) => onSubmit(formData),
    null,
  );
  const { values, errors, setValue, getInputProps, handleSubmit } = useZodForm(schema, {
    new_pin: '',
    confirm_pin: '',
    password: '',
  });
  const serverErrors = isPending ? undefined : failure?.fieldErrors;

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    startTransition(() => submit(formData));
  };

  return (
    <form noValidate action={submit} onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-5 md:gap-6">
      <CustomField id="new-pin" label="New PIN" error={errors.new_pin ?? serverErrors?.new_pin}>
        <CustomPinInput name="new_pin" value={values.new_pin} onValueChange={(pin) => setValue('new_pin', pin)} />
      </CustomField>
      <CustomField id="confirm-pin" label="New PIN again" error={errors.confirm_pin ?? serverErrors?.confirm_pin}>
        <CustomPinInput
          name="confirm_pin"
          value={values.confirm_pin}
          onValueChange={(pin) => setValue('confirm_pin', pin)}
        />
      </CustomField>
      {hasPassword && (
        <CustomField
          id="pin-password"
          label="Your password"
          hint="We ask so nobody else can change your PIN."
          error={errors.password ?? serverErrors?.password}
          action={<Lock aria-hidden="true" className="size-4 text-muted-foreground" />}
        >
          <CustomPasswordInput {...getInputProps('password')} autoComplete="current-password" />
        </CustomField>
      )}
      {failure && !isPending && <CustomFormMessage message={failure.error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        {secondaryAction}
        <Button type="submit" disabled={isPending} className={cn(!secondaryAction && 'w-full')}>
          {isPending ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default CustomPinForm;
