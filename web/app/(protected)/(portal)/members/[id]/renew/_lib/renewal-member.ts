import type { Member } from '@/types/member';

export type RenewalMember = Pick<Member, 'id' | 'name' | 'account_number' | 'contact_number' | 'membership'>;
