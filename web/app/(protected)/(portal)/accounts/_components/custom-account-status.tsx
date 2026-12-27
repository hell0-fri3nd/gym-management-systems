import CustomStatusBadge from '@/components/custom/custom-status-badge';

type CustomAccountStatusProps = {
  isActive: boolean;
};

const CustomAccountStatus = ({ isActive }: CustomAccountStatusProps) => {
  if (!isActive) return <span className="text-muted-foreground">Turned off</span>;

  return <CustomStatusBadge tone="active" label="Active" appearance="plain" />;
};

export default CustomAccountStatus;
