import { useSyncExternalStore } from 'react';

import { formatGymTime } from '@/lib/clock';

const TICK_MS = 1_000;

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, TICK_MS);

  return () => clearInterval(timer);
};

export const useGymClock = (): string | null =>
  useSyncExternalStore(
    subscribe,
    () => formatGymTime(new Date()),
    () => null,
  );
