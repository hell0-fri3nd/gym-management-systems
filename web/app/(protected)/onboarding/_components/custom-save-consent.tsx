import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

type CustomSaveConsentProps = {
  isChecked: boolean;
  error?: string;
  onCheckedChange: (isChecked: boolean) => void;
};

const CustomSaveConsent = ({ isChecked, error, onCheckedChange }: CustomSaveConsentProps) => (
  <div className="rounded-xl bg-muted text-sm">
    <label htmlFor="should_save" className="flex min-h-11 cursor-pointer gap-3 p-4">
      <Checkbox
        id="should_save"
        aria-describedby="should-save-message"
        aria-invalid={error ? true : undefined}
        checked={isChecked}
        onCheckedChange={(checked) => onCheckedChange(checked === true)}
        className="mt-0.5"
      />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-medium">Save my height and weight</span>
        <span id="should-save-message" className={cn('text-muted-foreground', error && 'text-destructive')}>
          {error ?? 'Only you can see them. Delete them any time in Calculators.'}
        </span>
      </span>
    </label>
  </div>
);

export default CustomSaveConsent;
