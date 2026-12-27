import { Skeleton } from '@/components/ui/skeleton';

const CustomSignInSkeleton = () => (
  <div role="status" className="mx-auto flex w-full flex-1 flex-col gap-6 py-12 md:max-w-105 lg:max-w-90 lg:justify-center">
    <span className="sr-only">Loading…</span>
    <Skeleton className="h-9 w-40" />
    <Skeleton className="h-4 w-64 max-w-full" />
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-11 w-full" />
  </div>
);

export default CustomSignInSkeleton;
