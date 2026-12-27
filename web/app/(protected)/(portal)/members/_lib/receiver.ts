import { formatRoles } from '@/lib/navigation';
import type { CurrentUser } from '@/types/auth';

export type Receiver = {
  name: string;
  label: string;
};

export const toReceiver = ({ name, roles }: CurrentUser): Receiver => ({ name, label: formatRoles(roles) });
