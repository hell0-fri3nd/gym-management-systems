import { Switch } from '@/components/ui/switch';

type CustomPackageSaleSwitchProps = {
  hint: string;
  isOnSale: boolean;
  onChange: (isOnSale: boolean) => void;
};

const CustomPackageSaleSwitch = ({ hint, isOnSale, onChange }: CustomPackageSaleSwitchProps) => (
  <div className="flex items-center justify-between gap-4">
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor="package-on-sale" className="text-sm font-medium">
        On sale at the front desk
      </label>
      <p id="package-on-sale-hint" className="text-xs text-muted-foreground">
        {hint}
      </p>
    </div>
    <Switch
      id="package-on-sale"
      aria-describedby="package-on-sale-hint"
      checked={isOnSale}
      onCheckedChange={onChange}
    />
  </div>
);

export default CustomPackageSaleSwitch;
