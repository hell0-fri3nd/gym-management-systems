import { Skeleton } from '@/components/ui/skeleton';

const QrLoading = () => (
  <div role="status" className="dark flex min-h-svh items-center justify-center bg-background p-6">
    <span className="sr-only">Loading…</span>
    <Skeleton className="aspect-square w-full max-w-sm rounded-2xl" />
  </div>
);

export default QrLoading;
