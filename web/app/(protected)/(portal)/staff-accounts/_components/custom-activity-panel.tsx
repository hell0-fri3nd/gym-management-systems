import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPager from '@/components/custom/custom-pager';
import { ACCOUNT_PAGE_SIZE, accountData } from '@/data/account';
import type { ActivityFilters } from '@/types/account';

import { toActivityRow } from '../_lib/activity';
import CustomActivityFilters from './custom-activity-filters';
import CustomActivityLog from './custom-activity-log';

type CustomActivityPanelProps = {
  filters: ActivityFilters;
  today: string;
};

const isBackwards = ({ from, to }: ActivityFilters) => from !== '' && to !== '' && from > to;

const CustomActivityPanel = async ({ filters, today }: CustomActivityPanelProps) => {
  const { page, ...params } = filters;
  const [accounts, activity] = await Promise.all([
    accountData.listAll(),
    isBackwards(filters) ? null : accountData.listActivity(filters),
  ]);

  return (
    <section aria-label="Activity log" className="flex min-w-0 flex-col gap-4">
      <CustomActivityFilters filters={filters} people={accounts.map(({ id, name }) => ({ id, name }))} />
      {activity ? (
        <>
          <CustomActivityLog entries={activity.items.map((event) => toActivityRow(event, today))} />
          <CustomPager
            label="Activity pages"
            path="/staff-accounts"
            params={{ tab: 'activity', ...params }}
            page={page}
            size={ACCOUNT_PAGE_SIZE}
            total={activity.total}
          />
        </>
      ) : (
        <CustomFormMessage message="Choose a To day on or after the From day." />
      )}
      <p className="text-xs text-muted-foreground">The log can&apos;t be edited or deleted, not even by an Admin.</p>
    </section>
  );
};

export default CustomActivityPanel;
