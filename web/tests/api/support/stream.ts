import { getToken, type Caller } from './client';
import { getLocalApi } from './local-api';

type StreamAnswer = {
  status: number;
  contentType: string;
};

export const openStream = async (
  caller: Caller,
  path: string,
  headers: Record<string, string> = {},
): Promise<StreamAnswer> => {
  const controller = new AbortController();
  const authorization: Record<string, string> =
    caller === 'nobody' ? {} : { Authorization: `Bearer ${await getToken(caller)}` };

  try {
    const response = await fetch(`${getLocalApi().origin}/api/v1${path}`, {
      headers: { ...authorization, ...headers },
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
    });

    return { status: response.status, contentType: response.headers.get('content-type') ?? '' };
  } finally {
    controller.abort();
  }
};
