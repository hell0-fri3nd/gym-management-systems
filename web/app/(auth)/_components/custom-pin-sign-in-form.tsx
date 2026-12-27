'use client';

import { startTransition, useActionState, useRef } from 'react';

import { continueWithPin } from '@/actions/auth';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPinInput from '@/components/custom/custom-pin-input';
import { useZodForm } from '@/hooks/use-zod-form';
import { pinSignInSchema } from '@/types/account';

type CustomPinSignInFormProps = {
  returnPath: string;
};

const CustomPinSignInForm = ({ returnPath }: CustomPinSignInFormProps) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [failure, pinAction, isPending] = useActionState(continueWithPin, null);
  const { values, errors, setValue, reset, handleSubmit } = useZodForm(pinSignInSchema, { pin: '' });

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);

    startTransition(() => pinAction(formData));
    reset();
  };

  const handlePinChange = (pin: string) => {
    if (!isPending) setValue('pin', pin);
  };

  const handleComplete = () => {
    if (!isPending) formRef.current?.requestSubmit();
  };

  return (
    <form
      ref={formRef}
      noValidate
      action={pinAction}
      onSubmit={handleSubmit(handleValid)}
      className="flex flex-col gap-6"
    >
      <input type="hidden" name="next" value={returnPath} />
      <CustomField id="pin" label="PIN" error={errors.pin}>
        <CustomPinInput
          name="pin"
          value={values.pin}
          onValueChange={handlePinChange}
          onComplete={handleComplete}
        />
      </CustomField>
      {failure && !isPending && <CustomFormMessage message={failure.fieldErrors?.pin ?? failure.error} />}
      {isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Checking…
        </p>
      )}
    </form>
  );
};

export default CustomPinSignInForm;
