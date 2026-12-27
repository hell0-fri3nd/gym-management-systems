import { Checkbox } from '@/components/ui/checkbox';

type CustomReminderChoicesProps<Value extends string> = {
  id: string;
  legend: string;
  options: readonly { value: Value; label: string; hint?: string }[];
  selected: Value[];
  error?: string;
  onChange: (selected: Value[]) => void;
};

const CustomReminderChoices = <Value extends string>({
  id,
  legend,
  options,
  selected,
  error,
  onChange,
}: CustomReminderChoicesProps<Value>) => {
  const handleToggle = (value: Value, isChecked: boolean) =>
    onChange(
      options
        .map((option) => option.value)
        .filter((option) => (option === value ? isChecked : selected.includes(option))),
    );

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined} className="min-w-0 border-b pb-8">
      <legend className="mb-3 text-sm font-medium">{legend}</legend>
      <div className="flex flex-col gap-2">
        {options.map(({ value, label, hint }) => (
          <label
            key={value}
            htmlFor={`${id}-${value}`}
            className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm"
          >
            <Checkbox
              id={`${id}-${value}`}
              className="not-data-checked:border-muted-foreground"
              checked={selected.includes(value)}
              onCheckedChange={(checked) => handleToggle(value, checked === true)}
            />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-medium">{label}</span>
              {hint && <span className="text-muted-foreground">{hint}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
};

export default CustomReminderChoices;
