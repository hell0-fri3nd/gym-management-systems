import type { NextRequest } from 'next/server';

import { visitStreamData } from '@/data/visit-stream';

export const GET = (request: NextRequest) => visitStreamData.watchOwn(request.signal);
