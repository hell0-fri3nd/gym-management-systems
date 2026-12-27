import type { ActivityEvent } from '@/types/account';

const ACTION_LABELS: Partial<Record<string, string>> = {
  'access.denied': 'Tried to open something not allowed',
  'auth.sign_in': 'Signed in',
  'auth.sign_out': 'Signed out',
  'auth.refresh': 'Stayed signed in',
  'auth.refresh_pin': 'Continued with a PIN',
  'auth.end_other_sessions': 'Signed out everywhere else',
  'password.confirm': 'Confirmed a password',
  'password.change': 'Changed their password',
  'password.set': 'Set a password from a link',
  'password_link.request': 'Asked for a password link',
  'password_link.send': 'Sent a password link',
  'pin.change': 'Set or changed their PIN',
  'pin.reset': 'Reset a PIN',
  'user.create': 'Created an account',
  'user.update': 'Edited an account',
  'member.create': 'Registered a member',
  'member.update': 'Edited member details',
  'member.remind': 'Sent a renewal reminder',
  'guest.create': 'Saved a walk-in guest',
  'guest.update': 'Edited a walk-in guest',
  'guest.link_member': 'Linked a guest to a member',
  'visit.request': 'Asked to check in',
  'visit.check_in': 'Checked in',
  'visit.leave_request': 'Asked to check out',
  'visit.check_out': 'Checked out',
  'visit.close': 'Closed a visit',
  'visit.undo': 'Undid a check-in step',
  'payment.create': 'Recorded a payment',
  'payment.cancel': 'Cancelled a payment',
  'membership.create': 'Started a membership',
  'membership.cancel': 'Cancelled a membership',
  'membership.move': 'Moved the dates of a membership',
  'coaching_pack.create': 'Sold a coaching pack',
  'coaching_pack.change_coach': 'Changed the coach of a pack',
  'package.create': 'Added a package',
  'package.update': 'Edited a package',
  'coaching_session.create': 'Booked a coaching session',
  'coaching_session.complete': 'Marked a session done',
  'coaching_session.miss': 'Marked a session missed',
  'coaching_session.cancel': 'Cancelled a coaching session',
  'coaching_session.remind': 'Sent a session reminder',
  'coach_availability.replace': 'Changed coaching hours',
  'body_measurement.save': 'Saved height and weight',
  'body_measurement.delete': 'Deleted height and weight',
  'opening_hours.update': 'Changed the opening hours',
  'gym_qr.display': 'Started the QR screen',
  'reminder_settings.create': 'Set up renewal reminders',
  'reminder_settings.update': 'Changed renewal reminders',
  'reminder_settings.test': 'Sent a sample reminder',
  'notification.create': 'Created a notification',
  'notification.deliver': 'Sent a notification',
  'notification.read': 'Read notifications',
  'notification.dismiss': 'Dismissed a notification',
  'push_subscription.create': 'Turned on phone notifications',
  'push_subscription.update': 'Updated phone notifications',
  'push_subscription.delete': 'Turned off phone notifications',
  'messenger_connection.connect': 'Connected the Facebook Page',
  'messenger_connection.disconnect': 'Disconnected the Facebook Page',
  'messenger_connection.update': 'Changed the Messenger assistant',
  'messenger_connection.test': 'Tested the Messenger assistant',
  'messenger_conversation.receive': 'Received a Messenger chat',
  'messenger_conversation.staff_reply': 'Replied on Messenger',
  'messenger_webhook.receive': 'Received a Messenger update',
};

const FAILURE_LABELS: Partial<Record<string, string>> = {
  'auth.sign_in': "Couldn't sign in",
  'auth.refresh': "Couldn't stay signed in",
  'auth.refresh_pin': "Couldn't continue with a PIN",
  'password.confirm': 'Entered a wrong password',
  'password.set': "Couldn't set a password from a link",
  'password_link.send': "Couldn't send a password link",
  'notification.deliver': "Couldn't send a notification",
  'member.remind': "Couldn't send a renewal reminder",
  'reminder_settings.test': "Couldn't send a sample reminder",
};

export const toWords = (code: string): string => {
  const words = code.replace(/[._]/g, ' ');

  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
};

export const labelAction = ({ action, outcome }: Pick<ActivityEvent, 'action' | 'outcome'>): string => {
  const label = ACTION_LABELS[action] ?? toWords(action);

  if (outcome === 'success' || action === 'access.denied') return label;
  if (outcome === 'denied') return `${label} (refused)`;

  return FAILURE_LABELS[action] ?? `${label} (did not work)`;
};
