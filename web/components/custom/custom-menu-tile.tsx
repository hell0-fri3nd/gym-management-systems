import Link from 'next/link';

import { getItemHref, type NavItem } from '@/lib/nav-items';
import { cn } from '@/lib/utils';

type CustomMenuTileProps = {
  item: NavItem;
  isActive: boolean;
  onNavigate: () => void;
};

const TILE_CLASS = 'flex h-full min-h-20 flex-col justify-between gap-2 rounded-lg p-3 text-sm font-medium';

const CustomMenuTile = ({ item, isActive, onNavigate }: CustomMenuTileProps) => {
  const Icon = item.icon;

  if (!item.isReady) {
    return (
      <div className={cn(TILE_CLASS, 'border border-dashed text-muted-foreground')}>
        <Icon aria-hidden="true" className="size-6" />
        <span className="flex flex-col">
          {item.label}
          <span className="text-xs font-normal">Not built yet</span>
        </span>
      </div>
    );
  }

  return (
    <Link
      href={getItemHref(item)}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={cn(TILE_CLASS, 'bg-muted active:bg-border', isActive && 'ring-2 ring-foreground ring-inset')}
    >
      <span className="flex items-start justify-between">
        <Icon aria-hidden="true" className="size-6" />
        {isActive && <span aria-hidden="true" className="size-2 rounded-xs bg-chart-1" />}
      </span>
      {item.label}
    </Link>
  );
};

export default CustomMenuTile;
