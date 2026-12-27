'use client';

import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useHydrated } from '@/hooks/use-hydrated';
import { THEMES } from '@/lib/themes';
import { cn } from '@/lib/utils';

type CustomThemeSwitchProps = {
  hasLabels?: boolean;
};

const CustomThemeSwitch = ({ hasLabels = false }: CustomThemeSwitchProps) => {
  const { theme, setTheme } = useTheme();
  const isHydrated = useHydrated();

  return (
    <div role="group" aria-label="Theme" className={cn('flex gap-1 rounded-xl bg-muted p-1', !hasLabels && 'w-fit')}>
      {THEMES.map(({ value, label, shortLabel, icon: Icon }) => {
        const isSelected = isHydrated && theme === value;
        const button = (
          <Button
            key={value}
            variant="ghost"
            size="sm"
            aria-label={label}
            aria-pressed={isSelected}
            onClick={() => setTheme(value)}
            className={cn(
              'text-muted-foreground',
              hasLabels && 'flex-1 px-0!',
              isSelected && 'bg-background text-foreground shadow-sm hover:bg-background dark:hover:bg-background',
            )}
          >
            <Icon aria-hidden="true" className={cn(hasLabels && 'size-4')} />
            {hasLabels && shortLabel}
          </Button>
        );

        if (hasLabels) return button;

        return (
          <Tooltip key={value}>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
};

export default CustomThemeSwitch;
