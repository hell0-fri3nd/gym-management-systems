import { Skeleton } from '@/components/ui/skeleton';

const ROW_KEYS = ['first', 'second', 'third', 'fourth'] as const;

const MemberLoading = () => (
  <div role="status" className="flex flex-col gap-8">
    <span className="sr-only">Loading…</span>
    <Skeleton className="h-10 w-72 max-w-full rounded-xl" />
    <div className="flex flex-col gap-3">
      {ROW_KEYS.map((key) => (
        <Skeleton key={key} className="h-12 w-full" />
      ))}
    </div>
  </div>
);

export default MemberLoading;
