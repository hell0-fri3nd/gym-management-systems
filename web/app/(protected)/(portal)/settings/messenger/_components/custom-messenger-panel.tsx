import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import { Button } from '@/components/ui/button';

type CustomMessengerPanelProps = {
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
  backLabel?: string;
  onBack?: () => void;
  shouldFocus?: boolean;
};

const focusHeading = (heading: HTMLHeadingElement | null) => heading?.focus();

const CustomMessengerPanel = ({
  title,
  description,
  children,
  actions,
  backLabel = 'Back',
  onBack,
  shouldFocus = true,
}: CustomMessengerPanelProps) => (
  <CustomPanel className="gap-6">
    <div className="flex flex-col gap-1">
      <h2 ref={shouldFocus ? focusHeading : undefined} tabIndex={-1} className="text-lg font-semibold outline-none">
        {title}
      </h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    {children}
    <div className="flex flex-col-reverse gap-2 border-t border-foreground/10 pt-5 md:flex-row md:items-center">
      {onBack && (
        <Button type="button" variant="ghost" onClick={onBack}>
          <ChevronLeft aria-hidden="true" />
          {backLabel}
        </Button>
      )}
      {actions && <div className="flex flex-col-reverse gap-2 md:ml-auto md:flex-row">{actions}</div>}
    </div>
  </CustomPanel>
);

export default CustomMessengerPanel;
