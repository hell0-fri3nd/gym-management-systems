import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/format';

type CustomInitialsProps = {
  name: string;
  size?: 'sm' | 'default' | 'lg';
};

const CustomInitials = ({ name, size = 'default' }: CustomInitialsProps) => (
  <Avatar size={size} aria-hidden="true">
    <AvatarFallback className="font-medium text-foreground">{getInitials(name)}</AvatarFallback>
  </Avatar>
);

export default CustomInitials;
