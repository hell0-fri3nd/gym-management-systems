import { ATTENDANCE_ENDPOINTS } from './attendance/endpoints';
import { BILLING_ENDPOINTS } from './billing/endpoints';
import { CALCULATOR_ENDPOINTS } from './calculators/endpoints';
import { COACHING_ENDPOINTS } from './coaching/endpoints';
import { IDENTITY_ENDPOINTS } from './identity/endpoints';
import { MEMBER_ENDPOINTS } from './members/endpoints';
import { MESSENGER_ENDPOINTS } from './messenger/endpoints';
import { NOTIFICATION_ENDPOINTS } from './notifications/endpoints';
import { REPORT_ENDPOINTS } from './reports/endpoints';
import type { Endpoint } from './support/endpoint';

export const ENDPOINTS: readonly Endpoint[] = [
  ...IDENTITY_ENDPOINTS,
  ...MEMBER_ENDPOINTS,
  ...BILLING_ENDPOINTS,
  ...ATTENDANCE_ENDPOINTS,
  ...COACHING_ENDPOINTS,
  ...NOTIFICATION_ENDPOINTS,
  ...MESSENGER_ENDPOINTS,
  ...CALCULATOR_ENDPOINTS,
  ...REPORT_ENDPOINTS,
];
