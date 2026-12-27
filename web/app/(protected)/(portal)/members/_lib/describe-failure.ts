import type { ActionFailure } from '@/types/action';

export const describeFailure = ({ error, fieldErrors }: ActionFailure): string =>
  Object.values(fieldErrors ?? {}).join(' ') || error;
