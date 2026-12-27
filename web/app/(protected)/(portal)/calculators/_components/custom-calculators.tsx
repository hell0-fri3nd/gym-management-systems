'use client';

import { type SubmitEvent, useState, useTransition } from 'react';
import { Info } from 'lucide-react';
import { toast } from 'sonner';

import { deleteMeasurement, saveMeasurement } from '@/actions/measurement';
import CustomBodyFields from '@/components/custom/custom-body-fields';
import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import CustomPanel from '@/components/custom/custom-panel';
import CustomUnitToggle from '@/components/custom/custom-unit-toggle';
import { Button } from '@/components/ui/button';
import { convertBody } from '@/lib/body-values';
import type { BodyMeasurement, SavedMeasurement, Unit } from '@/types/measurement';

import {
  type CalculatorInput,
  type CalculatorTab,
  type CalculatorValues,
  createValues,
  parseForm,
} from '../_lib/form';
import CustomEnergyFields from './custom-energy-fields';
import CustomResult from './custom-result';
import CustomSaveMeasurement from './custom-save-measurement';

type CustomCalculatorsProps = {
  tab: CalculatorTab;
  saved: SavedMeasurement | null;
};

const getInitialInput = (values: CalculatorValues): CalculatorInput | null => {
  const parsed = parseForm(values, 'metric', 'bmi');

  return parsed.ok ? parsed.input : null;
};

const CustomCalculators = ({ tab, saved }: CustomCalculatorsProps) => {
  const [unit, setUnit] = useState<Unit>('metric');
  const [values, setValues] = useState(() => createValues(saved));
  const [input, setInput] = useState(() => getInitialInput(values));
  const [hasFailed, setHasFailed] = useState(false);
  const [shouldSave, setShouldSave] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const parsed = parseForm(values, unit, tab);
  const errors = hasFailed && !parsed.ok ? parsed.errors : {};
  const Fields = tab === 'bmi' ? CustomBodyFields : CustomEnergyFields;

  const handleChange = (change: Partial<CalculatorValues>) => setValues((current) => ({ ...current, ...change }));

  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === unit) return;

    handleChange(convertBody(values, unit));
    setUnit(nextUnit);
  };

  const save = async (body: BodyMeasurement) => {
    const failure = await saveMeasurement(body);

    if (failure) {
      toast.error("Couldn't save your height and weight", { description: failure.error, duration: Infinity });
      return;
    }

    toast.success('Height and weight saved', { description: 'They fill this in next time.' });
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasFailed(!parsed.ok);
    setInput(parsed.ok ? parsed.input : null);

    if (!parsed.ok || !shouldSave) return;

    const { body } = parsed.input;
    startSaving(() => save(body));
  };

  const handleDelete = () =>
    startSaving(async () => {
      const failure = await deleteMeasurement();

      if (failure) {
        toast.error("Couldn't delete your saved values", { description: failure.error, duration: Infinity });
        return;
      }

      setShouldSave(false);
      toast.success('Saved values deleted');
    });

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:justify-between">
        <CustomLinkTabs
          label="Calculators"
          tabs={[
            { label: 'BMI', href: '/calculators', isActive: tab === 'bmi' },
            { label: 'Calories per day (TDEE)', href: '/calculators?tab=tdee', isActive: tab === 'tdee' },
          ]}
        />
        <CustomUnitToggle unit={unit} onChange={handleUnitChange} />
      </div>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">
        <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-5">
          <Fields values={values} errors={errors} unit={unit} onChange={handleChange} />
          <CustomSaveMeasurement
            isChecked={shouldSave}
            savedOn={saved?.saved_on ?? null}
            onCheckedChange={setShouldSave}
            onDelete={handleDelete}
          />
          <Button type="submit" disabled={isSaving} className="w-full md:w-fit">
            {isSaving ? 'Saving…' : 'Calculate'}
          </Button>
          <p className="flex gap-3 text-sm text-muted-foreground">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            These are estimates, not medical advice. Only your height and weight are saved, and only if you tick the
            box.
          </p>
        </form>
        <div aria-live="polite">
          <CustomPanel className="gap-5">
            <CustomResult tab={tab} input={input} unit={unit} />
          </CustomPanel>
        </div>
      </div>
    </>
  );
};

export default CustomCalculators;
