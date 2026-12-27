import { QrCode, Smartphone, UserRound, type LucideIcon } from 'lucide-react';

import type { VisitMethod } from '@/types/visit';

type CustomVisitMethodIconProps = {
  method: VisitMethod;
};

const METHOD_ICONS = {
  app: Smartphone,
  qr_form: QrCode,
  staff: UserRound,
} as const satisfies Record<VisitMethod, LucideIcon>;

const CustomVisitMethodIcon = ({ method }: CustomVisitMethodIconProps) => {
  const Icon = METHOD_ICONS[method];

  return <Icon aria-hidden="true" className="size-4 shrink-0" />;
};

export default CustomVisitMethodIcon;
