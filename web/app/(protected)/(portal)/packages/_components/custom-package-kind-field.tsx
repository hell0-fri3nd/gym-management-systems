import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type PackageKind, packageKindSchema } from '@/types/package';

type CustomPackageKindFieldProps = {
  value: PackageKind;
  onChange: (kind: PackageKind) => void;
};

const KIND_LABELS = {
  day_pass: 'Day pass',
  membership: 'Membership',
  coaching: 'Coaching',
} as const satisfies Record<PackageKind, string>;

const CustomPackageKindField = ({ value, onChange }: CustomPackageKindFieldProps) => (
  <div className="flex min-w-0 flex-col gap-2">
    <Label htmlFor="package-kind">Kind</Label>
    <Select value={value} onValueChange={(kind) => onChange(packageKindSchema.parse(kind))}>
      <SelectTrigger id="package-kind" className="w-full text-base md:text-sm">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {packageKindSchema.options.map((kind) => (
          <SelectItem key={kind} value={kind}>
            {KIND_LABELS[kind]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

export default CustomPackageKindField;
