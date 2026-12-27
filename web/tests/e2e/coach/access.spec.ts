import { testOpenPages, testRefusedPages } from '../support/access';

testOpenPages([
  { path: '/dashboard', heading: 'Today' },
  { path: '/schedule', heading: 'Schedule' },
  { path: '/calculators', heading: 'Calculators' },
]);

testRefusedPages([
  '/check-in',
  '/members',
  '/members/new',
  '/payments',
  '/packages',
  '/reports',
  '/accounts',
  '/settings/reminders',
  '/settings/messenger',
  '/visits',
  '/coaching',
]);
