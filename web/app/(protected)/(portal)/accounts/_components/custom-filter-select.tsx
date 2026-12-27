import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type CustomFilterSelectProps = {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
};

const CustomFilterSelect = ({ name, label, value, options }: CustomFilterSelectProps) => (
  <div className="flex min-w-0 flex-col gap-2">
    <Label htmlFor={`activity-${name}`}>{label}</Label>
    <Select name={name} defaultValue={value}>
      <SelectTrigger id={`activity-${name}`} className="h-11! w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

export default CustomFilterSelect;
