import {
  Banknote,
  BellRing,
  Calculator,
  CalendarCheck,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  ClipboardList,
  ContactRound,
  Dumbbell,
  History,
  House,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LogIn,
  MessageCircle,
  QrCode,
  ScanQrCode,
  Smartphone,
  Store,
  Tag,
  UserRoundCheck,
  UserRoundPlus,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

import { getDashboardView, type Role } from '@/lib/navigation';

export type NavItem = {
  label: string;
  path: string;
  view?: Role;
  icon: LucideIcon;
  isReady: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const createItem = (label: string, path: string, icon: LucideIcon, isReady = true): NavItem => ({
  label,
  path,
  icon,
  isReady,
});

const createDashboardItem = (label: string, view: Role, icon: LucideIcon): NavItem => ({
  label,
  path: '/dashboard',
  view,
  icon,
  isReady: true,
});

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Dashboards',
    items: [
      createDashboardItem('Admin dashboard', 'admin', LayoutDashboard),
      createDashboardItem('Staff dashboard', 'staff', Store),
      createDashboardItem('Coach dashboard', 'coach', ClipboardList),
      createDashboardItem('Member home', 'member', House),
    ],
  },
  {
    label: 'Front desk',
    items: [
      createItem('Check-in', '/check-in', UserRoundCheck),
      createItem('Members', '/members', UsersRound),
      createItem('Register member', '/members/new', UserRoundPlus),
      createItem('Payments', '/payments', Banknote),
      createItem('End shift', '/payments/end-shift', ClipboardCheck),
      createItem('Attendance', '/attendance', CalendarCheck, false),
    ],
  },
  {
    label: 'Admin',
    items: [
      createItem('Reports', '/reports', ChartColumn),
      createItem('Packages and prices', '/packages', Tag),
      createItem('Staff accounts', '/staff-accounts', IdCard),
      createItem('Renewal reminders', '/settings/reminders', BellRing),
      createItem('Facebook Messenger', '/settings/messenger', MessageCircle),
    ],
  },
  {
    label: 'Coach',
    items: [createItem('Schedule', '/schedule', CalendarDays), createItem('Clients', '/clients', ContactRound, false)],
  },
  {
    label: 'Member',
    items: [
      createItem('Scan to check in', '/scan', ScanQrCode),
      createItem('My attendance', '/visits', History),
      createItem('Coaching', '/coaching', Dumbbell),
      createItem('Calculators', '/calculators', Calculator),
    ],
  },
  {
    label: 'Account',
    items: [
      createItem('Sign in', '/sign-in', LogIn),
      createItem('Sign in with PIN', '/sign-in/pin', KeyRound),
    ],
  },
  {
    label: 'Public',
    items: [createItem('QR screen', '/qr', QrCode), createItem('Attendance by phone', '/attend', Smartphone)],
  },
];

export const TAB_ITEMS: NavItem[] = [
  createItem('Home', '/dashboard', House),
  createItem('Check-in', '/check-in', UserRoundCheck),
  createItem('Members', '/members', UsersRound),
  createItem('Payments', '/payments', Banknote),
];

const isWithin = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

export const findActiveTab = (pathname: string) => TAB_ITEMS.find(({ path }) => isWithin(pathname, path));

export const getItemHref = ({ path, view }: NavItem) => (view ? `${path}?view=${view}` : path);

export const findActiveHref = (pathname: string, view: string | null) => {
  const dashboardView = getDashboardView(view);
  const matches = NAV_GROUPS.flatMap(({ items }) => items).filter(
    ({ path, view: itemView }) => isWithin(pathname, path) && (!itemView || itemView === dashboardView),
  );
  const closest = matches.sort((first, second) => second.path.length - first.path.length).at(0);

  return closest && getItemHref(closest);
};
