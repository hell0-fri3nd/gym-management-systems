'use client';

import { Button } from '@/components/ui/button';
import { WEEKDAYS } from '@/lib/coaching-dates';

type CustomWeekdayFieldProps = {
  weekdays: number[];
  error?: string;
  onChange: (weekdays: number[]) => void;
};

const CustomWeekdayField = ({ weekdays, error, onChange }: CustomWeekdayFieldProps) => {
  const handleToggle = (weekday: number) =>
    onChange(weekdays.includes(weekday) ? weekdays.filter((day) => day !== weekday) : [...weekdays, weekday]);

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? 'weekdays-message' : undefined}>
      <legend className="mb-2 text-sm font-medium">Days</legend>
      <div className="flex flex-wrap gap-2">
        {WEEKDAYS.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={weekdays.includes(value) ? 'default' : 'outline'}
            aria-pressed={weekdays.includes(value)}
            onClick={() => handleToggle(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      {error && (
        <p id="weekdays-message" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
};

export default CustomWeekdayField;
