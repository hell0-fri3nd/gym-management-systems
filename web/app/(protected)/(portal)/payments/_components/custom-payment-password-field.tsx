import { Lock } from 'lucide-react';

import CustomPasswordInput from '@/components/custom/custom-password-input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type CustomPaymentPasswordFieldProps = {
  isAdmin: boolean;
  error?: string;
  onChange: () => void;
};

const CustomPaymentPasswordField = ({ isAdmin, error, onChange }: CustomPaymentPasswordFieldProps) => {
  const hint = isAdmin
    ? 'Cancelling a payment asks for your password again.'
    : 'Only the Admin can cancel a payment. Ask them to type it here.';

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="cancel-password">
        <Lock aria-hidden="true" className="size-4" />
        {isAdmin ? 'Your password' : 'Admin password'}
      </Label>
      <CustomPasswordInput
        id="cancel-password"
        name="password"
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby="cancel-password-message"
        onChange={onChange}
      />
      <p id="cancel-password-message" className={cn('text-xs text-muted-foreground', error && 'text-destructive')}>
        {error ?? hint}
      </p>
    </div>
  );
};

export default CustomPaymentPasswordField;
