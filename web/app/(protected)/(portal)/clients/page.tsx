import type { Metadata } from 'next';
import { z } from 'zod';

import { requireRole } from '@/lib/session';

import CustomClientDetail from './_components/custom-client-detail';
import CustomClientList from './_components/custom-client-list';

export const metadata: Metadata = { title: 'Clients' };

const pageNumberSchema = z.coerce.number().int().positive().catch(1);

const searchSchema = z.object({
  client: z.uuid().optional().catch(undefined),
  list: pageNumberSchema,
  page: pageNumberSchema,
});

const ClientsPage = async ({ searchParams }: PageProps<'/clients'>) => {
  const user = await requireRole('/clients');

  const { client, list, page } = searchSchema.parse(await searchParams);

  if (!client) return <CustomClientList page={page} />;

  return <CustomClientDetail coachId={user.id} clientId={client} list={list} page={page} />;
};

export default ClientsPage;
