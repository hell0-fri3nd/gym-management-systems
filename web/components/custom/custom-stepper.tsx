import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

type CustomStepperProps = {
  steps: string[];
  current: number;
};

const CustomStepper = ({ steps, current }: CustomStepperProps) => (
  <ol className="flex max-w-3xl items-center gap-3">
    {steps.map((step, position) => {
      const number = position + 1;
      const isDone = number < current;
      const isCurrent = number === current;

      return (
        <li
          key={step}
          aria-current={isCurrent ? 'step' : undefined}
          className={cn('flex items-center gap-2.5 text-sm', number < steps.length && 'flex-1')}
        >
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground tabular-nums',
              isDone && 'text-foreground',
              isCurrent && 'bg-primary text-primary-foreground',
            )}
          >
            {isDone ? <Check aria-hidden="true" className="size-4" /> : number}
          </span>
          <span
            className={cn(
              'sr-only font-medium whitespace-nowrap text-muted-foreground lg:not-sr-only',
              (isDone || isCurrent) && 'text-foreground',
              isCurrent && 'not-sr-only',
            )}
          >
            {step}
            {isDone && <span className="sr-only">, done</span>}
          </span>
          {number < steps.length && <span aria-hidden="true" className="h-px min-w-3 flex-1 bg-border" />}
        </li>
      );
    })}
  </ol>
);

export default CustomStepper;
