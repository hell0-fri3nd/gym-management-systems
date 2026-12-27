import type { NextRequest } from 'next/server';

import { visitStreamData } from '@/data/visit-stream';
import { readVisitCode } from '@/lib/visit-code';

const NOT_FOUND = 404;

export const GET = async (request: NextRequest) => {
  const visitCode = await readVisitCode();

  if (!visitCode) return new Response(null, { status: NOT_FOUND });

  return visitStreamData.watchCurrent(visitCode, request.signal);
};
