'use client';

import { type SubmitEvent, useState } from 'react';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { WEEKDAYS } from '@/lib/coaching-dates';
import { countSlots } from '@/lib/coaching-slots';
import { getFieldErrors } from '@/lib/validation';
import { type AvailabilityForm, availabilityFormSchema } from '@/types/coaching';

type CustomAvailabilityFormProps = {
  onSave: (form: AvailabilityForm) => void;
  onCancel: () => void;
};

const SESSION_LENGTHS = ['30', '45', '60', '90'] as const;

const INITIAL_VALUES = {
  weekdays: [1, 2, 3],
  start_time: '15:00',
  end_time: '18:00',
  session_minutes: '60',
  is_weekly: true,
};

const CustomAvailabilityForm = ({ onSave, onCancel }: CustomAvailabilityFormProps) => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [hasTriedSaving, setHasTriedSaving] = useState(false);
  const parsed = availabilityFormSchema.safeParse(values);
  const errors = hasTriedSaving && parsed.error ? getFieldErrors(parsed.error) : {};
  const sessionCount = parsed.success
    ? parsed.data.weekdays.length * countSlots(parsed.data.start_time, parsed.data.end_time, parsed.data.session_minutes)
    : 0;
  const period = values.is_weekly ? 'a week' : 'this week';

  const handleChange = (change: Partial<typeof INITIAL_VALUES>) => setValues((current) => ({ ...current, ...change }));

  const handleToggleDay = (weekday: number) =>
    handleChange({
      weekdays: values.weekdays.includes(weekday)
        ? values.weekdays.filter((day) => day !== weekday)
        : [...values.weekdays, weekday],
    });

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasTriedSaving(true);

    if (parsed.success && sessionCount > 0) onSave(parsed.data);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2" aria-describedby={errors.weekdays ? 'weekdays-message' : undefined}>
        <legend className="mb-2 text-sm font-medium">Days</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map(({ value, label }) => {
            const isSelected = values.weekdays.includes(value);

            return (
              <Button
                key={value}
                size="sm"
                variant={isSelected ? 'default' : 'outline'}
                aria-pressed={isSelected}
                onClick={() => handleToggleDay(value)}
                type="button"
              >
                {label}
              </Button>
            );
          })}
        </div>
        {errors.weekdays && (
          <p id="weekdays-message" className="text-xs text-destructive">
            {errors.weekdays}
          </p>
        )}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <CustomField id="start-time" label="From" error={errors.start_time}>
          <Input
            type="time"
            value={values.start_time}
            onChange={(event) => handleChange({ start_time: event.target.value })}
          />
        </CustomField>
        <CustomField id="end-time" label="To" error={errors.end_time}>
          <Input
            type="time"
            value={values.end_time}
            onChange={(event) => handleChange({ end_time: event.target.value })}
          />
        </CustomField>
      </div>
      <Select value={values.session_minutes} onValueChange={(session_minutes) => handleChange({ session_minutes })}>
        <CustomField id="session-minutes" label="Each session">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
        </CustomField>
        <SelectContent position="popper">
          {SESSION_LENGTHS.map((minutes) => (
            <SelectItem key={minutes} value={minutes}>
              {minutes} minutes
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="is-weekly">Repeat every week</Label>
          <p id="is-weekly-hint" className="text-xs text-muted-foreground">
            {values.is_weekly ? 'Until you change it' : 'Only the week you are looking at'}
          </p>
        </div>
        <Switch
          id="is-weekly"
          aria-describedby="is-weekly-hint"
          checked={values.is_weekly}
          onCheckedChange={(is_weekly) => handleChange({ is_weekly })}
        />
      </div>
      <p aria-live="polite" className="rounded-xl bg-muted p-4">
        {sessionCount > 0
          ? `This opens ${sessionCount} ${sessionCount === 1 ? 'session' : 'sessions'} ${period} for members to book. Times that clash with a booked session are skipped.`
          : 'This opens no sessions yet. Choose a day, and leave room for at least one session between From and To.'}
      </p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save times</Button>
      </div>
    </form>
  );
};

export default CustomAvailabilityForm;
