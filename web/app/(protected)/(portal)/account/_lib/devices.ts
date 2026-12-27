import { formatGymMoment } from '@/lib/gym-moment';
import type { Device, DevicePage } from '@/types/account';

type Match = readonly [pattern: RegExp, name: string];

const SYSTEMS: readonly Match[] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/CrOS/, 'Chromebook'],
  [/Windows/, 'Windows'],
  [/Macintosh/, 'Mac'],
  [/Linux/, 'Linux'],
];

const BROWSERS: readonly Match[] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/(Firefox|FxiOS)\//, 'Firefox'],
  [/(Chrome|CriOS)\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const findName = (matches: readonly Match[], userAgent: string) =>
  matches.find(([pattern]) => pattern.test(userAgent))?.[1];

const nameDevice = (userAgent: string | null): string =>
  [findName(SYSTEMS, userAgent ?? ''), findName(BROWSERS, userAgent ?? '')].filter(Boolean).join(', ') ||
  'Unknown device';

export const toDevices = ({ items }: DevicePage, today: string): Device[] =>
  items.map(({ id, signed_in_at, user_agent, is_current }) => ({
    id,
    name: nameDevice(user_agent),
    signed_in_label: formatGymMoment(signed_in_at, today),
    is_current,
  }));
