import CustomDetailList from '@/components/custom/custom-detail-list';
import type { ReminderStats } from '@/types/reminder';

type CustomReminderStatsProps = {
  stats: ReminderStats;
};

type Channel = ReminderStats['channels_this_month'][number]['channel'];

const CHANNEL_WORDS = {
  app: ['in the app', 'in the app'],
  push: ['phone alert', 'phone alerts'],
  text: ['text', 'texts'],
  email: ['email', 'emails'],
} as const satisfies Record<Channel, readonly [string, string]>;

const describeCount = (channel: Channel, count: number) => {
  const [one, many] = CHANNEL_WORDS[channel];

  return `${count} ${count === 1 ? one : many}`;
};

const CustomReminderStats = ({ stats }: CustomReminderStatsProps) => {
  const { channels_this_month: channels, failure_reasons_this_month: reasons } = stats;
  const failedCount = channels.reduce((total, { failed }) => total + failed, 0);

  return (
    <CustomDetailList
      items={[
        {
          label: 'Sent this month',
          value: channels.map(({ channel, sent }) => describeCount(channel, sent)).join(', '),
        },
        { label: 'Could not send', value: failedCount },
        ...reasons.map(({ reason, count }) => ({ label: reason || 'No reason given', value: count })),
      ]}
    />
  );
};

export default CustomReminderStats;
