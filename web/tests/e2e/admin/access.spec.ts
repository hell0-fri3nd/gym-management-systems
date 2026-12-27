import { testOpenPages, testRefusedPages } from '../support/access';

testOpenPages([
  { path: '/dashboard', heading: 'This month' },
  { path: '/check-in', heading: 'Check-in' },
  { path: '/members', heading: 'Members' },
  { path: '/members/new', heading: 'Register member' },
  { path: '/payments', heading: 'Payments' },
  { path: '/reports', heading: 'Reports' },
  { path: '/packages', heading: 'Packages and prices' },
  { path: '/accounts', heading: 'Accounts' },
  { path: '/settings/reminders', heading: 'Renewal reminders' },
  { path: '/settings/messenger', heading: 'Facebook Messenger' },
  { path: '/calculators', heading: 'Calculators' },
  { path: '/account', heading: 'Your account' },
]);

testRefusedPages(['/schedule', '/visits', '/coaching']);
