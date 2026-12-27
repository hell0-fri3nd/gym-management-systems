import 'server-only';

import type { Role } from '@/lib/navigation';
import type { Notification } from '@/types/notification';

const SAMPLE_NOTIFICATIONS = {
  admin: [
    { id: 'admin-ending', title: '3 memberships end this week', body: 'See Members to follow up.', time_label: 'Today, 8:00 AM', is_read: false },
    { id: 'admin-messenger', title: 'Messenger chat needs a person', body: 'Someone asked about a refund. 21 hours left to reply.', time_label: 'Today, 9:12 AM', is_read: false },
    { id: 'admin-shift', title: 'Shift closed ₱20 over', body: 'Bea Cruz, Dec 24. The note is in Reports.', time_label: 'Dec 24', is_read: true },
  ],
  staff: [
    { id: 'staff-ending', title: '3 memberships end this week', body: 'Remind them when they check in. See Members.', time_label: 'Today, 8:00 AM', is_read: false },
    { id: 'staff-messenger', title: 'Messenger chat needs a person', body: 'Someone asked about a refund. 21 hours left to reply.', time_label: 'Today, 9:12 AM', is_read: false },
    { id: 'staff-shift', title: 'Shift ends at 2:00 PM', body: 'Close your shift and count the cash before you leave.', time_label: 'Today, 7:00 AM', is_read: true },
    { id: 'staff-cancelled', title: 'Payment cancelled by Admin', body: '₱800 GCash from Dec 24. The reason is in the audit log.', time_label: 'Dec 25', is_read: true },
  ],
  coach: [
    { id: 'coach-soon', title: 'Session in 1 hour', body: 'Mobility with Ana Garcia, 1:00 PM.', time_label: 'Today, 12:00 PM', is_read: false },
    { id: 'coach-booked', title: 'Session booked', body: 'Maria Santos, Monday, Dec 28 at 7:00 AM.', time_label: 'Yesterday, 6:40 PM', is_read: false },
  ],
  member: [
    { id: 'member-ending', title: 'Your membership ends in 5 days', body: 'Renew at the front desk with cash or GCash.', time_label: 'Today, 10:00 AM', is_read: false },
    { id: 'member-moved', title: 'Coach Paolo moved your session', body: 'Monday, Dec 28 is now 8:00 AM.', time_label: 'Yesterday, 6:40 PM', is_read: false },
    { id: 'member-done', title: 'Session done', body: 'Strength with Coach Paolo. 6 sessions left.', time_label: 'Dec 26', is_read: true },
    { id: 'member-payment', title: 'Payment received', body: '₱1,500 cash for Monthly.', time_label: 'Dec 1', is_read: true },
  ],
} satisfies Record<Role, Notification[]>;

export const notificationData = {
  list: async (role: Role): Promise<Notification[]> => SAMPLE_NOTIFICATIONS[role],
};
