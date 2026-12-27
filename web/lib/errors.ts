import { z } from 'zod';

import type { ActionFailure } from '@/types/action';

export const apiErrorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({ field: z.string(), issue: z.string() })).nullish(),
    request_id: z.string().nullish(),
  }),
});

export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>['error'];

const UNAVAILABLE_MESSAGE = 'The gym system is not answering. Wait a moment, then try again.';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Partial<Record<string, string>>;
  readonly requestId?: string;

  constructor(status: number, body?: ApiErrorBody) {
    super(body?.message ?? UNAVAILABLE_MESSAGE);
    this.name = 'ApiError';
    this.status = status;
    this.code = body?.code ?? 'unknown_error';
    this.fieldErrors = Object.fromEntries((body?.details ?? []).map(({ field, issue }) => [field, issue]));
    this.requestId = body?.request_id ?? undefined;
  }
}

export class ApiUnavailableError extends ApiError {
  constructor() {
    super(503, { code: 'api_unavailable', message: UNAVAILABLE_MESSAGE });
    this.name = 'ApiUnavailableError';
  }
}

export class UnauthorizedError extends ApiError {
  constructor(body?: ApiErrorBody) {
    super(401, body);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(body?: ApiErrorBody) {
    super(403, body);
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends ApiError {
  constructor(body?: ApiErrorBody) {
    super(404, body);
    this.name = 'NotFoundError';
  }
}

export const createApiError = (status: number, body?: ApiErrorBody): ApiError => {
  if (status === 401) return new UnauthorizedError(body);
  if (status === 403) return new ForbiddenError(body);
  if (status === 404) return new NotFoundError(body);

  return new ApiError(status, body);
};

export const toActionFailure = (error: unknown, messages: Partial<Record<string, string>>): ActionFailure => {
  if (!(error instanceof ApiError)) throw error;

  if (error.status === 422) {
    return { ok: false, error: 'Check the details, then try again.', fieldErrors: error.fieldErrors };
  }

  return { ok: false, error: messages[error.code] ?? UNAVAILABLE_MESSAGE };
};
