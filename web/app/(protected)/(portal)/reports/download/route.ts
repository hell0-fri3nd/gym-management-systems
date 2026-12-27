import type { NextRequest } from 'next/server';

import { reportData } from '@/data/report';
import { getGymToday } from '@/lib/clock';
import { ApiError } from '@/lib/errors';
import { requireRole } from '@/lib/session';
import { createReportFiltersSchema, type ReportFilters } from '@/types/report';

import { getReportFileName } from '../_lib/report-url';

const createFileResponse = async (filters: ReportFilters) => {
  try {
    return new Response(await reportData.getCsv(filters), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${getReportFileName(filters)}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    if (error instanceof ApiError) return new Response(null, { status: error.status });
    throw error;
  }
};

export const GET = async (request: NextRequest): Promise<Response> => {
  await requireRole('/reports');

  const params = Object.fromEntries(request.nextUrl.searchParams);

  return createFileResponse(createReportFiltersSchema(getGymToday()).parse(params));
};
