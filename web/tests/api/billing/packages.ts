import type { z } from 'zod';

import { getAccount } from '../../e2e/support/env';
import { createTestPerson } from '../../e2e/support/people';
import { read } from '../support/client';

import { packageSchema } from './schemas';

export type Package = z.infer<typeof packageSchema>;

type PackageOptions = {
  kind?: Package['kind'];
  length?: number;
  price?: string;
  is_on_sale?: boolean;
};

const createdIds = new Set<string>();

export const getNewPackage = (options: PackageOptions = {}) => ({
  name: createTestPerson('Package').name,
  kind: 'membership',
  length: 30,
  price: '25.50',
  is_on_sale: true,
  password: getAccount('admin').password,
  ...options,
});

export const createPackage = async (options: PackageOptions = {}): Promise<Package> => {
  const saved = await read('admin', 'POST', '/packages', packageSchema, {
    status: 201,
    data: getNewPackage(options),
  });
  createdIds.add(saved.id);

  return saved;
};

export const changePackage = (
  id: string,
  changes: { name?: string; length?: number; price?: string; is_on_sale?: boolean },
): Promise<Package> =>
  read('admin', 'PATCH', `/packages/${id}`, packageSchema, {
    data: { ...changes, password: getAccount('admin').password },
  });

export const hideTestPackages = async (): Promise<void> => {
  for (const id of createdIds) await changePackage(id, { is_on_sale: false });

  createdIds.clear();
};
