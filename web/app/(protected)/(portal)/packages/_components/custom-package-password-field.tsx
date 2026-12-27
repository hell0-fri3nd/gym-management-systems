import { Lock } from 'lucide-react';

import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type CustomPackagePasswordFieldProps = {
  hint: string;
  error?: string;
  value: string;
  onChange: (password: string) => void;
};

const CustomPackagePasswordField = ({ hint, error, value, onChange }: CustomPackagePasswordFieldProps) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor="package-password">
      <Lock aria-hidden="true" className="size-4" />
      Your password
    </Label>
    <CustomPasswordInput
      id="package-password"
      autoComplete="current-password"
      aria-invalid={error ? true : undefined}
      aria-describedby="package-password-message"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    <p id="package-password-message" className={cn('text-xs text-muted-foreground', error && 'text-destructive')}>
      {error ?? hint}
    </p>
  </div>
);

export default CustomPackagePasswordField;
