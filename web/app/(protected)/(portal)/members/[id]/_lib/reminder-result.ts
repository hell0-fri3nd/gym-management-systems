import { toast } from 'sonner';

import type { ReminderDelivery } from '@/types/member';

const CHANNEL_LABELS: Partial<Record<string, string>> = {
  app: 'In the app',
  push: 'Phone alert',
  text: 'Text',
  email: 'Email',
};

const describeDelivery = ({ channel, is_sent: isSent, failure_reason: reason }: ReminderDelivery) =>
  `${CHANNEL_LABELS[channel] ?? channel}: ${isSent ? 'sent' : (reason ?? 'not sent')}.`;

export const showReminderResult = (name: string, deliveries: ReminderDelivery[]): void => {
  const sentCount = deliveries.filter((delivery) => delivery.is_sent).length;
  const description = `${name}. ${deliveries.map(describeDelivery).join(' ')}`;

  if (sentCount === 0) {
    toast.error('Reminder not sent', { description, duration: Infinity });
    return;
  }

  if (sentCount < deliveries.length) {
    toast.warning('Reminder sent, but not every way', { description, duration: Infinity });
    return;
  }

  toast.success('Reminder sent', { description });
};
