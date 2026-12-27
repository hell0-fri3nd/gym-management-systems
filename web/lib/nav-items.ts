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
  LayoutDashboard,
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

import { hasAnyRole, type ProtectedRoute, ROUTE_ROLES } from '@/lib/access';
import { getDashboardView, type Role, ROLES } from '@/lib/navigation';

export type NavItem = {
  label: string;
  path: string;
  view?: Role;
  icon: LucideIcon;
  isReady: boolean;
  roles: readonly Role[];
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const createItem = (label: string, path: ProtectedRoute, icon: LucideIcon, isReady = true): NavItem => ({
  label,
  path,
  icon,
  isReady,
  roles: ROUTE_ROLES[path],
});

const createPublicItem = (label: string, path: string, icon: LucideIcon): NavItem => ({
  label,
  path,
  icon,
  isReady: true,
  roles: ROLES,
});

const createDashboardItem = (label: string, view: Role, icon: LucideIcon): NavItem => ({
  label,
  path: '/dashboard',
  view,
  icon,
  isReady: true,
  roles: [view],
});

const NAV_GROUPS: NavGroup[] = [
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
    ],
  },
  {
    label: 'Tools',
    items: [createItem('Calculators', '/calculators', Calculator)],
  },
  {
    label: 'Public',
    items: [createPublicItem('QR screen', '/qr', QrCode), createPublicItem('Attendance by phone', '/attend', Smartphone)],
  },
];

const MAX_TABS = 4;

const TAB_ITEMS: NavItem[] = [
  createItem('Home', '/dashboard', House),
  createItem('Check-in', '/check-in', UserRoundCheck),
  createItem('Members', '/members', UsersRound),
  createItem('Payments', '/payments', Banknote),
  createItem('Schedule', '/schedule', CalendarDays),
  createItem('Scan', '/scan', ScanQrCode),
  createItem('Attendance', '/visits', History),
  createItem('Coaching', '/coaching', Dumbbell),
  createItem('Calculators', '/calculators', Calculator),
];

export const getNavGroups = (roles: readonly Role[]): NavGroup[] =>
  NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasAnyRole(roles, item.roles)),
  })).filter(({ items }) => items.length > 0);

export const getTabItems = (roles: readonly Role[]): NavItem[] =>
  TAB_ITEMS.filter((item) => hasAnyRole(roles, item.roles)).slice(0, MAX_TABS);

const isWithin = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

export const findActiveTab = (pathname: string, items: NavItem[]): NavItem | undefined =>
  items.find(({ path }) => isWithin(pathname, path));

export const getItemHref = ({ path, view }: NavItem): string => (view ? `${path}?view=${view}` : path);

export const findActiveHref = (pathname: string, view: string | null, roles: readonly Role[]): string | undefined => {
  const dashboardView = getDashboardView(view, roles);
  const matches = getNavGroups(roles).flatMap(({ items }) => items).filter(
    ({ path, view: itemView }) => isWithin(pathname, path) && (!itemView || itemView === dashboardView),
  );
  const closest = matches.sort((first, second) => second.path.length - first.path.length).at(0);

  return closest && getItemHref(closest);
};
