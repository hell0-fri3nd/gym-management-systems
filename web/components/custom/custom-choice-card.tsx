'use client';

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

import { RadioGroupItem } from '@/components/ui/radio-group';
import { cn } from '@/lib/utils';

type CustomChoiceCardProps = {
  id: string;
  value: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  trailing?: ReactNode;
  className?: string;
};

const CustomChoiceCard = ({ id, value, title, description, icon: Icon, trailing, className }: CustomChoiceCardProps) => (
  <label
    htmlFor={id}
    className={cn(
      'flex min-h-11 cursor-pointer items-center gap-4 rounded-xl border-2 border-transparent bg-muted p-4 text-sm has-data-[state=checked]:border-primary has-data-[state=checked]:bg-background',
      className,
    )}
  >
    <RadioGroupItem id={id} value={value} />
    {Icon && <Icon aria-hidden="true" className="size-5 shrink-0" />}
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="font-medium">{title}</span>
      {description && <span className="text-muted-foreground">{description}</span>}
    </span>
    {trailing && <span className="shrink-0 font-semibold tabular-nums">{trailing}</span>}
  </label>
);

export default CustomChoiceCard;
