import type { VisitMethod } from '@/types/visit';

import CustomVisitMethodIcon from './custom-visit-method-icon';

const METHODS = [
  { method: 'app', label: 'App' },
  { method: 'qr_form', label: 'QR form' },
  { method: 'staff', label: 'Checked in by staff' },
] as const satisfies { method: VisitMethod; label: string }[];

const CustomVisitLegend = () => (
  <ul aria-label="How each visit was checked in" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
    {METHODS.map(({ method, label }) => (
      <li key={method} className="flex items-center gap-2">
        <CustomVisitMethodIcon method={method} />
        {label}
      </li>
    ))}
  </ul>
);

export default CustomVisitLegend;
