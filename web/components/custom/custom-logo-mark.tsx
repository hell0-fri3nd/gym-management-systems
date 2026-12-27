import { cn } from '@/lib/utils';

type CustomLogoMarkProps = {
  className?: string;
};

const CustomLogoMark = ({ className }: CustomLogoMarkProps) => (
  <svg viewBox="0 0 28 18" aria-hidden="true" className={cn('h-4.5 w-7 fill-current', className)}>
    <rect x="0" y="8" width="4" height="10" rx="1.5" />
    <rect x="6" y="12" width="4" height="6" rx="1.5" className="fill-chart-1" />
    <rect x="12" y="6" width="4" height="12" rx="1.5" />
    <rect x="18" y="0" width="4" height="18" rx="1.5" />
    <rect x="24" y="5" width="4" height="13" rx="1.5" />
  </svg>
);

export default CustomLogoMark;
