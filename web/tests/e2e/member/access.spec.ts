import { testOpenPages, testRefusedPages } from '../support/access';

testOpenPages([
  { path: '/dashboard', heading: /^Hi, / },
  { path: '/visits', heading: 'Attendance' },
  { path: '/coaching', heading: 'Coaching' },
  { path: '/calculators', heading: 'Calculators' },
]);

testRefusedPages([
  '/check-in',
  '/qr',
  '/members',
  '/members/new',
  '/payments',
  '/packages',
  '/reports',
  '/staff-accounts',
  '/settings/reminders',
  '/settings/messenger',
  '/schedule',
]);
