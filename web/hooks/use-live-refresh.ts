import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const RETRY_MS = 5_000;

export const useLiveRefresh = (path: `/${string}`): void => {
  const router = useRouter();

  useEffect(() => {
    let source: EventSource;
    let retry: ReturnType<typeof setTimeout> | undefined;

    const refresh = () => router.refresh();

    const connect = () => {
      source = new EventSource(path);
      source.addEventListener('changed', refresh);
      source.addEventListener('error', handleError);
    };

    const handleError = () => {
      if (source.readyState !== EventSource.CLOSED) return;

      refresh();
      retry = setTimeout(connect, RETRY_MS);
    };

    connect();

    return () => {
      clearTimeout(retry);
      source.close();
    };
  }, [path, router]);
};
