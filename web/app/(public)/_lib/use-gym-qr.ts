import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { type GymQr, gymQrSchema } from '@/types/gym-qr';

const CODE_PATH = '/qr/code';
const ENDED = 401;
const RETRY_MS = 5_000;
const TIMEOUT_MS = 10_000;

type GymQrState = {
  qr: GymQr;
  isConnected: boolean;
};

const fetchGymQr = async (): Promise<GymQr | 'ended' | null> => {
  try {
    const response = await fetch(CODE_PATH, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) });

    if (response.status === ENDED) return 'ended';

    return gymQrSchema.safeParse(await response.json()).data ?? null;
  } catch {
    return null;
  }
};

export const useGymQr = (firstQr: GymQr): GymQrState => {
  const router = useRouter();
  const [state, setState] = useState<GymQrState>({ qr: firstQr, isConnected: true });

  useEffect(() => {
    let isOver = false;
    let timer: ReturnType<typeof setTimeout>;

    const schedule = (delayMs: number) => {
      clearTimeout(timer);
      timer = setTimeout(load, delayMs);
    };

    const load = async () => {
      const answer = await fetchGymQr();

      if (isOver) return;
      if (answer === 'ended') router.refresh();
      if (answer === null || answer === 'ended') {
        setState((current) => ({ ...current, isConnected: false }));
        return schedule(RETRY_MS);
      }

      setState({ qr: answer, isConnected: true });
      schedule(answer.seconds_left * 1000);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') schedule(0);
    };

    schedule(firstQr.seconds_left * 1000);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isOver = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [firstQr, router]);

  return state;
};
