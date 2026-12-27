import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

type CustomSettingChoicesProps<Name extends string> = {
  id: string;
  legend: string;
  isLegendHidden?: boolean;
  options: readonly { name: Name; label: string; hint?: string }[];
  values: Record<Name, boolean>;
  error?: string;
  onToggle: (name: Name, isChecked: boolean) => void;
  className?: string;
};

const CustomSettingChoices = <Name extends string>({
  id,
  legend,
  isLegendHidden = false,
  options,
  values,
  error,
  onToggle,
  className,
}: CustomSettingChoicesProps<Name>) => (
  <fieldset aria-describedby={error ? `${id}-error` : undefined} className={cn('min-w-0', className)}>
    <legend className={isLegendHidden ? 'sr-only' : 'mb-3 text-sm font-medium'}>{legend}</legend>
    <div className="flex flex-col gap-2">
      {options.map(({ name, label, hint }) => (
        <label
          key={name}
          htmlFor={`${id}-${name}`}
          className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm"
        >
          <Checkbox
            id={`${id}-${name}`}
            className="not-data-checked:border-muted-foreground"
            checked={values[name]}
            onCheckedChange={(checked) => onToggle(name, checked === true)}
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

export default CustomSettingChoices;
