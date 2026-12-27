import { gymQrData } from '@/data/gym-qr';
import { ApiError } from '@/lib/errors';

const NO_STORE = { 'Cache-Control': 'no-store' };

export const GET = async () => {
  try {
    return Response.json(await gymQrData.get(), { headers: NO_STORE });
  } catch (error) {
    if (error instanceof ApiError) return new Response(null, { status: error.status, headers: NO_STORE });
    throw error;
  }
};
