'use client';

import { startTransition, useActionState, useState } from 'react';

import { setUpMeasurement } from '@/actions/measurement';
import CustomBodyFields from '@/components/custom/custom-body-fields';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomUnitToggle from '@/components/custom/custom-unit-toggle';
import { Button } from '@/components/ui/button';
import { useZodForm } from '@/hooks/use-zod-form';
import { type BodyValues, convertBody, createBodyValues } from '@/lib/body-values';
import { createOnboardingHref } from '@/lib/onboarding';
import { cn } from '@/lib/utils';
import type { ActionFailure } from '@/types/action';
import { type BodyMeasurement, MEASUREMENT_INPUT_SCHEMAS, type Unit } from '@/types/measurement';

import CustomOnboardingFrame from './custom-onboarding-frame';
import CustomSaveConsent from './custom-save-consent';
import CustomSkipLink from './custom-skip-link';

type CustomBodyStepProps = {
  title: string;
  returnPath: string;
  saved: BodyMeasurement | null;
};

const BODY_FIELDS = ['height', 'feet', 'inches', 'weight'] as const satisfies (keyof BodyValues)[];

const CustomBodyStep = ({ title, returnPath, saved }: CustomBodyStepProps) => {
  const [unit, setUnit] = useState<Unit>('metric');
  const [failure, submit, isPending] = useActionState(
    (_state: ActionFailure | null, formData: FormData) => setUpMeasurement(returnPath, formData),
    null,
  );
  const { values, errors, setValue, handleSubmit } = useZodForm(MEASUREMENT_INPUT_SCHEMAS[unit], {
    ...createBodyValues(saved),
    should_save: '',
  });

  const handleChange = (change: Partial<BodyValues>) =>
    BODY_FIELDS.forEach((name) => {
      const value = change[name];

      if (value !== undefined) setValue(name, value);
    });

  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === unit) return;

    handleChange(convertBody(values, unit));
    setUnit(nextUnit);
  };

  const handleValid = (_input: unknown, form: HTMLFormElement) => {
    const formData = new FormData(form);
    formData.set('should_save', values.should_save);

    startTransition(() => submit(formData));
  };

  return (
    <CustomOnboardingFrame step="body" title={title} description="The calculators fill these in for you.">
      <form noValidate action={submit} onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-4 md:gap-6">
        <input type="hidden" name="unit" value={unit} />
        <CustomUnitToggle unit={unit} onChange={handleUnitChange} />
        <div className={cn('grid items-start gap-3 md:grid-cols-2', unit === 'metric' ? 'grid-cols-2' : 'grid-cols-[minmax(0,2fr)_minmax(0,1fr)]')}>
          <CustomBodyFields values={values} errors={errors} unit={unit} onChange={handleChange} hasUnitInLabel />
        </div>
        <CustomSaveConsent
          isChecked={values.should_save === 'on'}
          error={errors.should_save}
          onCheckedChange={(isChecked) => setValue('should_save', isChecked ? 'on' : '')}
        />
        {failure && !isPending && <CustomFormMessage message={failure.error} />}
        <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
          <CustomSkipLink href={createOnboardingHref('theme', returnPath)} />
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save height and weight'}
          </Button>
        </div>
      </form>
    </CustomOnboardingFrame>
  );
};

export default CustomBodyStep;
