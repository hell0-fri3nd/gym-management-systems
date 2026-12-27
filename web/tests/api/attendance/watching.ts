import { setTimeout } from 'node:timers/promises';

import { type Caller, getToken } from '../support/client';
import { getLocalApi } from '../support/local-api';

type StreamEvent = {
  event: string;
  data: string;
};

const SETTLE_MS = 2_000;
const LONGEST_WAIT_MS = 20_000;

const parseEvents = (text: string): StreamEvent[] =>
  text
    .split('\n\n')
    .map((block) => ({ event: /^event: (.*)$/m.exec(block)?.[1] ?? '', data: /^data: (.*)$/m.exec(block)?.[1] ?? '' }))
    .filter(({ event }) => event !== '');

export const collectEvents = async (
  caller: Caller,
  path: string,
  act: () => Promise<void>,
  headers: Record<string, string> = {},
): Promise<StreamEvent[]> => {
  const controller = new AbortController();
  const authorization: Record<string, string> =
    caller === 'nobody' ? {} : { Authorization: `Bearer ${await getToken(caller)}` };
  const decoder = new TextDecoder();
  let text = '';

  try {
    const response = await fetch(`${getLocalApi().origin}/api/v1${path}`, {
      headers: { ...authorization, ...headers },
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(LONGEST_WAIT_MS)]),
    });

    if (response.status !== 200 || !response.body) throw new Error(`${path} answered ${response.status}.`);

    const reader = response.body.getReader();

    const readNext = async (): Promise<boolean> => {
      const { done, value } = await reader.read();
      if (value) text += decoder.decode(value, { stream: true });

      return !done;
    };

    const readToEnd = async (): Promise<void> => {
      let isOpen = true;
      while (isOpen) isOpen = await readNext();
    };

    while (parseEvents(text).length === 0) {
      if (!(await readNext())) throw new Error(`${path} ended before its first event.`);
    }

    const listening = readToEnd().catch(() => undefined);
    await act();
    await setTimeout(SETTLE_MS);
    controller.abort();
    await listening;

    return parseEvents(text);
  } finally {
    controller.abort();
  }
};
