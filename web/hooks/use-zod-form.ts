import { type ChangeEvent, type SyntheticEvent, useState } from 'react';
import type { z } from 'zod';

import { getFieldErrors } from '@/lib/validation';

const focusField = (form: HTMLFormElement, name: string) => {
  const field = form.elements.namedItem(name);

  if (field instanceof HTMLElement) field.focus();
};

export const useZodForm = <Output, Values extends Record<string, string>>(
  schema: z.ZodType<Output>,
  initialValues: Values,
) => {
  const [values, setValues] = useState(initialValues);
  const [isChecked, setIsChecked] = useState(false);
  const result = schema.safeParse(values);
  const errors: Partial<Record<string, string>> = isChecked && !result.success ? getFieldErrors(result.error) : {};

  const setValue = (name: keyof Values & string, value: string) =>
    setValues((current) => ({ ...current, [name]: value }));

  const getInputProps = (name: keyof Values & string) => ({
    name,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) => setValue(name, event.target.value),
  });

  const reset = () => {
    setValues(initialValues);
    setIsChecked(false);
  };

  const handleSubmit = (onValid: (data: Output, form: HTMLFormElement) => void) => (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (result.success) {
      onValid(result.data, event.currentTarget);
      return;
    }

    setIsChecked(true);
    focusField(event.currentTarget, String(result.error.issues.at(0)?.path.at(0) ?? ''));
  };

  return { values, errors, setValue, getInputProps, reset, handleSubmit };
};
