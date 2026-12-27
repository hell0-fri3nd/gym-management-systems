'use client';

import CustomBodyFields from '@/components/custom/custom-body-fields';
import CustomChoiceCard from '@/components/custom/custom-choice-card';
import CustomField from '@/components/custom/custom-field';
import CustomNumberField from '@/components/custom/custom-number-field';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { activitySchema, sexSchema } from '@/types/measurement';

import type { CalculatorFieldsProps } from '../_lib/form';
import { ACTIVITY_LEVELS } from '../_lib/formulas';

const CustomEnergyFields = ({ values, errors, unit, onChange }: CalculatorFieldsProps) => (
  <>
    <div className="flex flex-col gap-2">
      <span id="sex-label" className="text-sm font-medium">
        Sex
      </span>
      <RadioGroup
        aria-labelledby="sex-label"
        value={values.sex}
        onValueChange={(value) => onChange({ sex: sexSchema.parse(value) })}
        className="grid-cols-2"
      >
        <CustomChoiceCard id="sex-female" value="female" title="Female" className="py-3" />
        <CustomChoiceCard id="sex-male" value="male" title="Male" className="py-3" />
      </RadioGroup>
    </div>
    <div className="grid grid-cols-1 items-start gap-x-3 gap-y-5 md:grid-cols-2">
      <CustomNumberField
        id="age"
        label="Age"
        error={errors.age}
        value={values.age}
        onChange={(age) => onChange({ age })}
      />
      <CustomBodyFields values={values} errors={errors} unit={unit} onChange={onChange} hasUnitInLabel />
      <CustomNumberField
        id="body-fat"
        label="Body fat % (optional)"
        error={errors.body_fat}
        value={values.body_fat}
        onChange={(body_fat) => onChange({ body_fat })}
      />
    </div>
    <Select value={values.activity} onValueChange={(value) => onChange({ activity: activitySchema.parse(value) })}>
      <CustomField id="activity" label="How active are you?">
        <SelectTrigger className="w-full min-w-0 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate">
          <SelectValue />
        </SelectTrigger>
      </CustomField>
      <SelectContent position="popper" className="max-w-[calc(100vw-2rem)]">
        {activitySchema.options.map((level) => (
          <SelectItem key={level} value={level} className="whitespace-normal">
            {ACTIVITY_LEVELS[level].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </>
);

export default CustomEnergyFields;
