import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type PackageUnit, packageUnitSchema } from '@/types/package';

type CustomPackageUnitFieldProps = {
  value: PackageUnit;
  onChange: (unit: PackageUnit) => void;
};

const CustomPackageUnitField = ({ value, onChange }: CustomPackageUnitFieldProps) => (
  <div className="flex min-w-0 flex-col gap-2">
    <Label htmlFor="package-unit">Counted in</Label>
    <Select value={value} onValueChange={(unit) => onChange(packageUnitSchema.parse(unit))}>
      <SelectTrigger id="package-unit" className="w-full text-base md:text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="days">Days</SelectItem>
        <SelectItem value="sessions">Sessions</SelectItem>
      </SelectContent>
    </Select>
  </div>
);

export default CustomPackageUnitField;
