import Form from 'next/form';

import CustomLinkTabs from '@/components/custom/custom-link-tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MemberFilters, MemberList } from '@/types/member';

import { getMembersHref } from '../_lib/members-href';

type CustomMemberFiltersProps = {
  filters: MemberFilters;
  counts: MemberList['counts'];
};

const TABS = [
  { status: 'all', label: 'All' },
  { status: 'active', label: 'Active' },
  { status: 'expiring', label: 'Expiring' },
  { status: 'expired', label: 'Expired' },
] as const;

const CustomMemberFilters = ({ filters, counts }: CustomMemberFiltersProps) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
    <CustomLinkTabs
      label="Membership status"
      tabs={TABS.map(({ status, label }) => ({
        label: `${label} ${counts[status]}`,
        href: getMembersHref({ status, q: filters.q, page: 1 }),
        isActive: filters.status === status,
      }))}
    />
    <Form action="/members" role="search" className="flex items-center gap-3 lg:w-80">
      {filters.status !== 'all' && <input type="hidden" name="status" value={filters.status} />}
      <Label htmlFor="member-search">Search</Label>
      <Input
        key={filters.q}
        id="member-search"
        type="search"
        name="q"
        defaultValue={filters.q}
        placeholder="Name, number, or account no."
        autoComplete="off"
      />
    </Form>
  </div>
);

export default CustomMemberFilters;
