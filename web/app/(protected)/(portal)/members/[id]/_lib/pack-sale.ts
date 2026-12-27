import type { Member } from '@/types/member';
import type { Package } from '@/types/package';

export type PackBuyer = Pick<Member, 'id' | 'name' | 'account_number'>;

export type PackOption = Pick<Package, 'id' | 'name' | 'length' | 'price'>;

export const formatSessions = (count: number): string => `${count} ${count === 1 ? 'session' : 'sessions'}`;
