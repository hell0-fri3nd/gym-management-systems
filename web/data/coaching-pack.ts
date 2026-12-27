import 'server-only';

import { apiFetch } from '@/data/api-client';
import {
  type PackCoach,
  type PackCoachInput,
  packCoachSchema,
  type PackSale,
  type PackSaleInput,
  packSaleSchema,
} from '@/types/coaching-pack';

export const coachingPackData = {
  sell: (memberId: string, input: PackSaleInput): Promise<PackSale> =>
    apiFetch(`/members/${memberId}/coaching-packs`, { method: 'POST', body: input, schema: packSaleSchema }),

  changeCoach: (packId: string, input: PackCoachInput): Promise<PackCoach> =>
    apiFetch(`/coaching-packs/${packId}`, { method: 'PATCH', body: input, schema: packCoachSchema }),
};
