import { Skeleton } from '@/components/ui/skeleton';

const OnboardingLoading = () => (
  <div role="status" className="flex flex-col gap-5 md:gap-8">
    <span className="sr-only">Loading…</span>
    <Skeleton className="h-7 w-full" />
    <div className="flex flex-col gap-2">
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="h-5 w-full" />
    </div>
    <Skeleton className="h-14 w-full" />
    <Skeleton className="h-14 w-full" />
    <Skeleton className="h-11 w-full" />
  </div>
);

export default OnboardingLoading;
