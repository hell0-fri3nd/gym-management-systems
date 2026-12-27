import { Skeleton } from '@/components/ui/skeleton';

const ROW_KEYS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'] as const;

const CustomPageSkeleton = () => (
  <div role="status" className="flex flex-col gap-8">
    <span className="sr-only">Loading…</span>
    <div className="flex flex-col gap-3">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-4 w-64 max-w-full" />
    </div>
    <Skeleton className="h-28 w-full rounded-2xl" />
    <div className="flex flex-col gap-3">
      {ROW_KEYS.map((key) => (
        <Skeleton key={key} className="h-14 w-full" />
      ))}
    </div>
  </div>
);

export default CustomPageSkeleton;
