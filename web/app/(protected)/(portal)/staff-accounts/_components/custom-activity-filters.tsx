import Form from 'next/form';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toQueryString } from '@/lib/query';
import { ACTIVITY_GROUPS, type ActivityFilters, FIRST_FILTER_DAY, LAST_FILTER_DAY } from '@/types/account';

import CustomFilterSelect from './custom-filter-select';

type CustomActivityFiltersProps = {
  filters: ActivityFilters;
  people: { id: string; name: string }[];
};

const GROUP_LABELS = {
  all: 'All',
  money: 'Money',
  members: 'Members',
  'sign-in': 'Sign-in',
  accounts: 'Accounts',
} as const satisfies Record<ActivityFilters['type'], string>;

const RESULTS = [
  { value: 'all', label: 'Any result' },
  { value: 'success', label: 'Worked' },
  { value: 'failure', label: 'Did not work' },
  { value: 'denied', label: 'Refused' },
];

const CustomActivityFilters = ({ filters, people }: CustomActivityFiltersProps) => {
  const { type, actor, outcome, from, to } = filters;
  const days = [
    { name: 'from', label: 'From', value: from },
    { name: 'to', label: 'To', value: to },
  ];

  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Filter the activity log" className="flex flex-wrap gap-2">
        {ACTIVITY_GROUPS.map((group) => (
          <Button key={group} asChild variant={group === type ? 'default' : 'outline'}>
            <Link
              href={`/staff-accounts${toQueryString({ tab: 'activity', type: group, actor, outcome, from, to })}`}
              scroll={false}
              aria-current={group === type ? 'true' : undefined}
            >
              {GROUP_LABELS[group]}
            </Link>
          </Button>
        ))}
      </nav>
      <Form
        key={[type, actor, outcome, from, to].join()}
        action="/staff-accounts"
        role="search"
        className="grid grid-cols-2 items-end gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
      >
        <input type="hidden" name="tab" value="activity" />
        <input type="hidden" name="type" value={type} />
        <CustomFilterSelect
          name="actor"
          label="Who"
          value={actor}
          options={[{ value: 'all', label: 'Everyone' }, ...people.map(({ id, name }) => ({ value: id, label: name }))]}
        />
        <CustomFilterSelect name="outcome" label="Result" value={outcome} options={RESULTS} />
        {days.map(({ name, label, value }) => (
          <div key={name} className="flex min-w-0 flex-col gap-2">
            <Label htmlFor={`activity-${name}`}>{label}</Label>
            <Input
              id={`activity-${name}`}
              type="date"
              name={name}
              min={FIRST_FILTER_DAY}
              max={LAST_FILTER_DAY}
              defaultValue={value}
            />
          </div>
        ))}
        <Button type="submit" variant="secondary" className="col-span-2 lg:col-span-1">
          Show
        </Button>
      </Form>
    </div>
  );
};

export default CustomActivityFilters;
