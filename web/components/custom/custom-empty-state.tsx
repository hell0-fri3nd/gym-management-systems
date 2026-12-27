import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type CustomEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  hint?: string;
  action?: ReactNode;
  isPage?: boolean;
};

const CustomEmptyState = ({ icon: Icon, title, hint, action, isPage = false }: CustomEmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
    <Icon aria-hidden="true" className="size-6 text-muted-foreground" />
    <div className="flex flex-col gap-1">
      {isPage ? (
        <h1 className="text-lg font-semibold">{title}</h1>
      ) : (
        <p className="text-sm font-medium">{title}</p>
      )}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
    {action}
  </div>
);

export default CustomEmptyState;
