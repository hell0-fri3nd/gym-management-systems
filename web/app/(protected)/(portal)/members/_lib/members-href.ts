import type { MemberFilters } from '@/types/member';

export const getMembersHref = ({ status, q, page }: MemberFilters): string => {
  const params = new URLSearchParams();

  if (status !== 'all') params.set('status', status);
  if (q) params.set('q', q);
  if (page > 1) params.set('page', String(page));

  const query = params.toString();

  return query ? `/members?${query}` : '/members';
};
