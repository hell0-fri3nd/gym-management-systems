'use client';

import { Lock } from 'lucide-react';

import CustomField from '@/components/custom/custom-field';
import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Button } from '@/components/ui/button';
import { pinChangeSchema } from '@/types/account';

import { useZodForm } from '@/hooks/use-zod-form';
import CustomPinInput from '@/components/custom/custom-pin-input';

type CustomPinChangeFormProps = {
  onSave: () => void;
  onCancel: () => void;
};

const CustomPinChangeForm = ({ onSave, onCancel }: CustomPinChangeFormProps) => {
  const { values, errors, setValue, getInputProps, handleSubmit } = useZodForm(pinChangeSchema, {
    new_pin: '',
    confirm_pin: '',
    password: '',
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSave)} className="flex flex-col gap-6">
      <CustomField id="new-pin" label="New PIN" hint="6 digits." error={errors.new_pin}>
        <CustomPinInput name="new_pin" value={values.new_pin} onValueChange={(pin) => setValue('new_pin', pin)} />
      </CustomField>
      <CustomField id="confirm-pin" label="New PIN again" error={errors.confirm_pin}>
        <CustomPinInput
          name="confirm_pin"
          value={values.confirm_pin}
          onValueChange={(pin) => setValue('confirm_pin', pin)}
        />
      </CustomField>
      <CustomField
        id="pin-password"
        label="Your password"
        hint="We ask so nobody else can change your PIN."
        error={errors.password}
        action={<Lock aria-hidden="true" className="size-4 text-muted-foreground" />}
      >
        <CustomPasswordInput {...getInputProps('password')} autoComplete="current-password" />
      </CustomField>
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Change PIN</Button>
      </div>
    </form>
  );
};

export default CustomPinChangeForm;
