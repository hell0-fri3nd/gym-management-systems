import { useEffect } from 'react';

const requestWakeLock = async (): Promise<WakeLockSentinel | null> => {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return null;

  try {
    return await navigator.wakeLock.request('screen');
  } catch {
    return null;
  }
};

export const useWakeLock = (): void => {
  useEffect(() => {
    let lock = requestWakeLock();

    const release = () => void lock.then((sentinel) => sentinel?.release());

    const handleVisibility = () => {
      release();
      lock = requestWakeLock();
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      release();
    };
  }, []);
};
