'use client';

import Link from 'next/link';
import { useTheme } from 'next-themes';

import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useHydrated } from '@/hooks/use-hydrated';
import { HOME_PATH } from '@/lib/sign-in-paths';
import { THEMES } from '@/lib/themes';

import CustomOnboardingFrame from './custom-onboarding-frame';
import CustomThemePreview from './custom-theme-preview';

type CustomThemeStepProps = {
  title: string;
  returnPath: string;
};

const CustomThemeStep = ({ title, returnPath }: CustomThemeStepProps) => {
  const { theme, setTheme } = useTheme();
  const isHydrated = useHydrated();

  return (
    <CustomOnboardingFrame
      step="theme"
      title={title}
      description="Kept on this device. Change it any time from your menu."
    >
      <RadioGroup
        aria-label="Theme"
        value={isHydrated ? (theme ?? '') : ''}
        onValueChange={setTheme}
        className="grid-cols-1 gap-3 md:grid-cols-3"
      >
        {THEMES.map(({ value, label }) => (
          <label
            key={value}
            htmlFor={`theme-${value}`}
            className="flex min-w-0 cursor-pointer items-center gap-4 rounded-xl border-2 border-transparent bg-muted p-3 text-sm font-medium has-data-[state=checked]:border-primary has-data-[state=checked]:bg-background md:flex-col md:items-stretch"
          >
            <CustomThemePreview theme={value} />
            <span className="flex min-w-0 items-center gap-2">
              <RadioGroupItem id={`theme-${value}`} value={value} />
              {label}
            </span>
          </label>
        ))}
      </RadioGroup>
      <Button asChild className="w-full">
        <Link href={returnPath}>{returnPath === HOME_PATH ? 'Go to dashboard' : 'Finish'}</Link>
      </Button>
    </CustomOnboardingFrame>
  );
};

export default CustomThemeStep;
