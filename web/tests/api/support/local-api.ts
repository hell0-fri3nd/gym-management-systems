import { getRootEnv } from '../../e2e/support/env';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

export const getLocalApi = (): { origin: string; port: string } => {
  const { origin, hostname, port } = new URL(getRootEnv().API_URL);

  if (!LOCAL_HOSTS.includes(hostname)) {
    throw new Error(`The API tests save data, so they run only against a local API, not ${hostname}.`);
  }

  return { origin, port: port || '80' };
};
