import { messengerData } from '@/data/messenger';
import { formatGymTime, toGymDate } from '@/lib/clock';
import { formatShortDate } from '@/lib/format';
import { MAX_PAGE_SIZE } from '@/types/page';

const REPLY_WINDOW_HOURS = 24;
const HOUR_MS = 60 * 60 * 1000;

const formatWhen = (dateTime: string) => `${formatShortDate(toGymDate(dateTime))}, ${formatGymTime(dateTime)}`;

const getHoursLeft = (lastMessageAt: string) => {
  const elapsed = Date.now() - new Date(lastMessageAt).getTime();

  return Math.max(0, Math.floor(REPLY_WINDOW_HOURS - elapsed / HOUR_MS));
};

export const readActivity = async (today: string) => {
  const [todayPage, answered, waiting, latest] = await Promise.all([
    messengerData.listConversations({ day: today, size: MAX_PAGE_SIZE }),
    messengerData.listConversations({ day: today, status: 'bot', size: 1 }),
    messengerData.listConversations({ status: 'waiting_for_staff', sort: 'last_message_at', size: 1 }),
    messengerData.listConversations({ size: 1 }),
  ]);
  const oldest = waiting.items.at(0);
  const last = latest.items.at(0);

  return {
    total: todayPage.total,
    answeredCount: answered.total,
    lastMessageLabel: last ? formatWhen(last.last_message_at) : null,
    conversations: todayPage.items.map(({ id, first_name, topic, status, last_message_at }) => ({
      id,
      first_name,
      topic,
      status,
      time_label: formatGymTime(last_message_at),
    })),
    waiting: oldest
      ? {
          count: waiting.total,
          first_name: oldest.first_name,
          topic: oldest.topic,
          time_label: formatWhen(oldest.last_message_at),
          hours_left: getHoursLeft(oldest.last_message_at),
        }
      : null,
  };
};

export type MessengerActivity = Awaited<ReturnType<typeof readActivity>>;
export type MessengerWaiting = NonNullable<MessengerActivity['waiting']>;
