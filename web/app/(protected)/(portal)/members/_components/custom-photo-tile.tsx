import { Camera } from 'lucide-react';

import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';

type CustomPhotoTileProps = {
  name?: string;
  size?: 'default' | 'lg';
};

const CustomPhotoTile = ({ name, size = 'default' }: CustomPhotoTileProps) => (
  <div
    aria-hidden="true"
    className={cn(
      'flex size-14 shrink-0 items-center justify-center rounded-xl bg-foreground/5 text-lg font-semibold',
      size === 'lg' && 'size-24 rounded-2xl text-3xl tracking-tight',
    )}
  >
    {name ? getInitials(name) : <Camera className="size-7 text-muted-foreground" />}
  </div>
);

export default CustomPhotoTile;
