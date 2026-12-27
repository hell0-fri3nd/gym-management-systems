import { testOpenPages, testRefusedPages } from '../support/access';

testOpenPages([
  { path: '/dashboard', heading: 'Today' },
  { path: '/check-in', heading: 'Check-in' },
  { path: '/members', heading: 'Members' },
  { path: '/payments', heading: 'Payments' },
  { path: '/calculators', heading: 'Calculators' },
]);

testRefusedPages([
  '/packages',
  '/reports',
  '/staff-accounts',
  '/settings/reminders',
  '/settings/messenger',
  '/schedule',
  '/visits',
  '/coaching',
]);
