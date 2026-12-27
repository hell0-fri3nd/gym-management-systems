import { redirect } from 'next/navigation';
import { ContactRound } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPager from '@/components/custom/custom-pager';
import { CLIENT_PAGE_SIZE, coachingData } from '@/data/coaching';

import { getClientHref, getClientsHref } from '../_lib/clients';
import CustomClientRow from './custom-client-row';

type CustomClientListProps = {
  page: number;
};

const CustomClientList = async ({ page }: CustomClientListProps) => {
  const { items: clients, total } = await coachingData.listClientPage(page);

  if (clients.length === 0 && total > 0) redirect(getClientsHref(Math.ceil(total / CLIENT_PAGE_SIZE)));

  return (
    <>
      <CustomPageHeader title="Clients" description={`${total} ${total === 1 ? 'client' : 'clients'}.`} />
      {clients.length === 0 ? (
        <CustomEmptyState
          icon={ContactRound}
          title="No clients yet"
          hint="A member becomes your client when they buy a coaching pack with you at the front desk."
        />
      ) : (
        <div className="flex flex-col gap-4">
          <ul aria-label="Your clients, with sessions left" className="divide-y border-y">
            {clients.map((client) => (
              <CustomClientRow
                key={client.member_user_id}
                client={client}
                href={getClientHref({ client: client.member_user_id, list: page })}
              />
            ))}
          </ul>
          <CustomPager label="Client pages" path="/clients" page={page} size={CLIENT_PAGE_SIZE} total={total} />
          <p className="text-sm text-muted-foreground">
            A client with an expired membership has to renew at the front desk before the session.
          </p>
        </div>
      )}
    </>
  );
};

export default CustomClientList;
