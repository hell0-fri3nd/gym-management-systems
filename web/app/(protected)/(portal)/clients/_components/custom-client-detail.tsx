import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CalendarPlus, UserRoundX } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomPageHeader from '@/components/custom/custom-page-header';
import CustomPager from '@/components/custom/custom-pager';
import CustomPanel from '@/components/custom/custom-panel';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Button } from '@/components/ui/button';
import { coachingData, SESSION_PAGE_SIZE } from '@/data/coaching';
import { getNow } from '@/lib/coaching-slots';

import { describeMembership, getClientHref, getClientsHref } from '../_lib/clients';
import CustomClientSessions from './custom-client-sessions';

type CustomClientDetailProps = {
  coachId: string;
  clientId: string;
  list: number;
  page: number;
};

const CustomClientDetail = async ({ coachId, clientId, list, page }: CustomClientDetailProps) => {
  const [clients, { items, total }] = await Promise.all([
    coachingData.listClients(),
    coachingData.listMemberSessionPage(clientId, page),
  ]);
  const client = clients.find(({ member_user_id: id }) => id === clientId);
  const listHref = getClientsHref(list);

  if (!client) {
    return (
      <CustomEmptyState
        isPage
        icon={UserRoundX}
        title="Not one of your clients"
        hint="Their coaching pack may be with another coach now, or was cancelled."
        action={
          <Button asChild>
            <Link href={listHref}>See your clients</Link>
          </Button>
        }
      />
    );
  }

  if (items.length === 0 && total > 0) {
    redirect(getClientHref({ client: clientId, list, page: Math.ceil(total / SESSION_PAGE_SIZE) }));
  }

  return (
    <>
      <CustomPageHeader
        title={client.name}
        back={{ href: listHref, label: 'Clients' }}
        actions={
          client.sessions_left > 0 && (
            <Button asChild>
              <Link href="/schedule">
                <CalendarPlus aria-hidden="true" />
                Add session
              </Link>
            </Button>
          )
        }
      />
      <CustomPanel title="Coaching">
        <CustomDetailList
          items={[
            { label: 'Sessions left', value: client.sessions_left },
            {
              label: 'Membership',
              value: <CustomStatusBadge appearance="plain" {...describeMembership(client.membership_status)} />,
            },
          ]}
        />
        <p className="text-xs text-muted-foreground">Sessions already booked are not in the sessions left.</p>
        {client.sessions_left === 0 && (
          <p className="text-sm">To add a session, the client first buys a coaching pack at the front desk.</p>
        )}
        {client.membership_status !== 'active' && client.membership_status !== 'expiring' && (
          <p className="text-sm">The client has to renew at the front desk before the next session.</p>
        )}
      </CustomPanel>
      <CustomClientSessions
        sessions={items.filter((session) => session.coach_user_id === coachId)}
        now={getNow()}
        pager={
          <CustomPager
            label="Session pages"
            path="/clients"
            params={{ client: clientId, list: String(list) }}
            page={page}
            size={SESSION_PAGE_SIZE}
            total={total}
          />
        }
      />
    </>
  );
};

export default CustomClientDetail;
