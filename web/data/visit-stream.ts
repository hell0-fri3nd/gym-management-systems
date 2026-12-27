import 'server-only';

import { apiStream } from '@/data/api-client';
import { createVisitCodeHeader } from '@/lib/visit-code';

export const visitStreamData = {
  watchAll: (signal: AbortSignal): Promise<Response> => apiStream('/visits/events', { signal }),

  watchOwn: (signal: AbortSignal): Promise<Response> => apiStream('/visits/current/events', { signal }),

  watchCurrent: (visitCode: string, signal: AbortSignal): Promise<Response> =>
    apiStream('/public/visits/current/events', {
      signal,
      isPublic: true,
      extraHeaders: createVisitCodeHeader(visitCode),
    }),
};
