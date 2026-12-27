import { useEffect, useState } from 'react';

const takeTokenFromAddress = () => {
  const { hash, pathname } = window.location;
  const token = new URLSearchParams(hash.slice(1)).get('token');

  if (hash) window.history.replaceState(null, '', pathname);

  return token || null;
};

export const useLinkToken = (): string | null | undefined => {
  const [token, setToken] = useState<string | null>();

  useEffect(() => {
    const readToken = () => {
      const found = takeTokenFromAddress();

      setToken((current) => found ?? current ?? null);
    };
    const timer = setTimeout(readToken);

    window.addEventListener('hashchange', readToken);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', readToken);
    };
  }, []);

  return token;
};
