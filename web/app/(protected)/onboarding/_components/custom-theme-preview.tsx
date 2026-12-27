import type { THEMES } from '@/lib/themes';
import { cn } from '@/lib/utils';

type CustomThemePreviewProps = {
  theme: (typeof THEMES)[number]['value'];
};

type CustomMiniDashboardProps = {
  className: string;
};

const BARS = [
  { hour: 'morning', className: 'h-1/4' },
  { hour: 'noon', className: 'h-1/3' },
  { hour: 'afternoon', className: 'h-1/2' },
  { hour: 'peak', className: 'h-full bg-chart-1' },
  { hour: 'evening', className: 'h-2/3' },
] as const;

const CustomMiniDashboard = ({ className }: CustomMiniDashboardProps) => (
  <div className={cn('absolute inset-0 flex bg-background', className)}>
    <div className="flex w-1/4 flex-col gap-1 border-r p-2">
      <span className="h-1 rounded-full bg-foreground" />
      <span className="h-1 rounded-full bg-muted" />
      <span className="h-1 rounded-full bg-muted" />
    </div>
    <div className="flex min-w-0 flex-1 flex-col gap-2 p-2">
      <span className="h-1.5 w-1/2 rounded-full bg-foreground" />
      <div className="flex min-h-0 flex-1 items-end gap-1">
        {BARS.map((bar) => (
          <span key={bar.hour} className={cn('flex-1 rounded-xs bg-chart-2', bar.className)} />
        ))}
      </div>
    </div>
  </div>
);

const CustomThemePreview = ({ theme }: CustomThemePreviewProps) => (
  <div aria-hidden="true" className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border md:h-24 md:w-full">
    {theme !== 'dark' && <CustomMiniDashboard className="light" />}
    {theme !== 'light' && (
      <CustomMiniDashboard className={cn('dark', theme === 'system' && '[clip-path:inset(0_0_0_50%)]')} />
    )}
  </div>
);

export default CustomThemePreview;
