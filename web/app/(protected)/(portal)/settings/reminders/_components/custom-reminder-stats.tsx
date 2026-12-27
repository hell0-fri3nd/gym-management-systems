import CustomDetailList from '@/components/custom/custom-detail-list';
import type { ReminderStats } from '@/types/reminder';

type CustomReminderStatsProps = {
  stats: ReminderStats;
};

const CustomReminderStats = ({ stats }: CustomReminderStatsProps) => (
  <CustomDetailList
    items={[
      {
        label: 'Sent this month',
        value: `${stats.sent_in_app} in the app, ${stats.sent_texts} texts, ${stats.sent_emails} emails`,
      },
      { label: 'Could not send', value: `${stats.failed}, ${stats.failed_reason}` },
      { label: 'Renewed after a reminder', value: `${stats.renewed} of ${stats.renewed_of}` },
      { label: 'Turned off by the member', value: stats.turned_off },
    ]}
  />
);

export default CustomReminderStats;
