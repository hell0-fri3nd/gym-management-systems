import CustomField from '@/components/custom/custom-field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Coach } from '@/types/coaching';

type CustomCoachFieldProps = {
  label: string;
  coaches: Coach[];
  value: string;
  onChange: (coachId: string) => void;
  error?: string;
};

const CustomCoachField = ({ label, coaches, value, onChange, error }: CustomCoachFieldProps) => (
  <Select value={value} onValueChange={onChange}>
    <CustomField id="coach_user_id" label={label} error={error}>
      <SelectTrigger className="w-full text-base md:text-sm">
        <SelectValue placeholder="Choose a coach" />
      </SelectTrigger>
    </CustomField>
    <SelectContent position="popper">
      {coaches.map(({ id, name, specialty }) => (
        <SelectItem key={id} value={id}>
          {specialty ? `${name}, ${specialty}` : name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

export default CustomCoachField;
