import { gymQrData } from '@/data/gym-qr';
import { readDisplayToken } from '@/lib/display-token';
import { ApiError } from '@/lib/errors';

const ENDED = 401;
const NO_STORE = { 'Cache-Control': 'no-store' };

const refuse = (status: number) => new Response(null, { status, headers: NO_STORE });

export const GET = async () => {
  const displayToken = await readDisplayToken();

  if (!displayToken) return refuse(ENDED);

  try {
    const qr = await gymQrData.find(displayToken);

    return qr ? Response.json(qr, { headers: NO_STORE }) : refuse(ENDED);
  } catch (error) {
    if (error instanceof ApiError) return refuse(error.status);
    throw error;
  }
};
