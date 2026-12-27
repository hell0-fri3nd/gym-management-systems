'use client';

import { toast } from 'sonner';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

type CustomConsentFieldProps = {
  firstName: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  error?: string;
};

const CustomConsentField = ({ firstName, isChecked, onChange, error }: CustomConsentFieldProps) => {
  const handleRead = () => {
    toast.info('The privacy notice comes later', { description: 'Its text has not been written yet.' });
  };

  return (
    <div className="flex items-start gap-3 rounded-xl bg-muted p-4">
      <Checkbox
        id="has_consented"
        checked={isChecked}
        onCheckedChange={(checked) => onChange(checked === true)}
        aria-invalid={error ? true : undefined}
        aria-describedby="has_consented-message"
        className="mt-0.5 bg-background data-checked:bg-primary"
      />
      <div className="flex min-w-0 flex-col gap-1.5">
        <Label htmlFor="has_consented" className="leading-snug">
          {firstName} agreed to the privacy notice
        </Label>
        <div id="has_consented-message" className="text-xs text-muted-foreground">
          <p>Their details are used only to run their membership.</p>
          {error && <p className="mt-1 text-destructive">{error}</p>}
        </div>
        <button
          type="button"
          onClick={handleRead}
          className="min-h-11 w-fit lg:min-h-6 rounded-sm text-xs underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-ring"
        >
          Read the notice
        </button>
      </div>
    </div>
  );
};

export default CustomConsentField;
