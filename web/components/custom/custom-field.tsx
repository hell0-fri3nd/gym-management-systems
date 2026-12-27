import { cloneElement, type ReactElement, type ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type ControlProps = {
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

type CustomFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  action?: ReactNode;
  children: ReactElement<ControlProps>;
  className?: string;
};

const CustomField = ({ id, label, hint, error, action, children, className }: CustomFieldProps) => {
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={cn('text-xs text-muted-foreground', error && 'text-destructive')}>
          {message}
        </p>
      )}
    </div>
  );
};

export default CustomField;
