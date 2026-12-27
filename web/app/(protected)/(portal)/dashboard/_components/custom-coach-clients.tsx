import { ContactRound } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { toGymDate } from '@/lib/clock';
import { describePastDay } from '@/lib/report-copy';
import type { CoachDashboard } from '@/types/dashboard';

import CustomListRow from './custom-list-row';

type CustomCoachClientsProps = {
  clients: CoachDashboard['clients'];
  today: string;
};

const RUNNING_LOW = 2;

const CustomCoachClients = ({ clients, today }: CustomCoachClientsProps) => {
  if (clients.length === 0) {
    return (
      <CustomEmptyState
        icon={ContactRound}
        title="No clients yet"
        hint="A member who buys a coaching package with you shows here."
      />
    );
  }

  return (
    <ul className="divide-y border-t">
      {clients.map((client) => {
        const label = `${client.sessions_left} of ${client.session_count} left`;
        const detail = client.last_session_at
          ? `Last session ${describePastDay(toGymDate(client.last_session_at), today)}`
          : 'No session done yet';

        return (
          <CustomListRow key={client.member_id} title={client.name} detail={detail}>
            {client.sessions_left <= RUNNING_LOW ? (
              <CustomStatusBadge appearance="plain" tone="expiring" label={label} />
            ) : (
              <span className="text-muted-foreground">{label}</span>
            )}
          </CustomListRow>
        );
      })}
    </ul>
  );
};

export default CustomCoachClients;
