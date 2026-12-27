import CustomStatusBadge from '@/components/custom/custom-status-badge';
import type { MemberSession } from '@/lib/coaching-slots';
import { SESSION_RESULTS } from '@/lib/session-results';

type CustomSessionResultProps = {
  session: Pick<MemberSession, 'status' | 'is_returned'>;
  isUpcoming?: boolean;
};

const getLabel = ({ session: { status, is_returned: isReturned }, isUpcoming }: CustomSessionResultProps) => {
  if (status === 'scheduled' && !isUpcoming) return 'Not marked yet';
  if (status === 'cancelled') return isReturned ? 'Cancelled, given back' : 'Cancelled, used';

  return SESSION_RESULTS[status].label;
};

const CustomSessionResult = ({ session, isUpcoming }: CustomSessionResultProps) => (
  <CustomStatusBadge
    appearance="plain"
    tone={SESSION_RESULTS[session.status].tone}
    label={getLabel({ session, isUpcoming })}
  />
);

export default CustomSessionResult;
