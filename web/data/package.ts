import 'server-only';

import { fetchAllItems } from '@/data/all-items';
import { apiFetch } from '@/data/api-client';
import { type Package, type PackageForm, packagePageSchema, packageSavedSchema } from '@/types/package';

export const packageData = {
  list: (): Promise<Package[]> => fetchAllItems('/packages', packagePageSchema),

  create: async ({ name, kind, length, price, is_on_sale, password }: PackageForm): Promise<void> => {
    await apiFetch('/packages', {
      method: 'POST',
      body: { name, kind, length, price, is_on_sale, password },
      schema: packageSavedSchema,
    });
  },

  update: async (id: string, { name, length, price, is_on_sale, password }: PackageForm): Promise<void> => {
    await apiFetch(`/packages/${id}`, {
      method: 'PATCH',
      body: { name, length, price, is_on_sale, password },
      schema: packageSavedSchema,
    });
  },
};
