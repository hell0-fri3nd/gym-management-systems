import { Checkbox } from '@/components/ui/checkbox';

type CustomCheckInConsentProps = {
  isChecked: boolean;
  error?: string;
  onChange: (isChecked: boolean) => void;
};

const CustomCheckInConsent = ({ isChecked, error, onChange }: CustomCheckInConsentProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor="walk-in-consent" className="flex min-h-11 cursor-pointer gap-3 text-sm text-muted-foreground">
      <Checkbox
        id="walk-in-consent"
        checked={isChecked}
        onCheckedChange={(checked) => onChange(checked === true)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? 'walk-in-consent-error' : undefined}
        className="mt-0.5"
      />
      Agreed to the privacy notice. Walk-in details are kept only for the gym&apos;s records.
    </label>
    {error && (
      <p id="walk-in-consent-error" className="text-xs text-destructive">
        {error}
      </p>
    )}
  </div>
);

export default CustomCheckInConsent;
