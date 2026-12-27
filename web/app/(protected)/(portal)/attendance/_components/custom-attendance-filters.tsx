import Form from 'next/form';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type AttendanceFilters, FIRST_ATTENDANCE_DAY, LAST_ATTENDANCE_DAY } from '@/types/visit';

type CustomAttendanceFiltersProps = {
  filters: AttendanceFilters;
};

const CustomAttendanceFilters = ({ filters: { from, to } }: CustomAttendanceFiltersProps) => {
  const days = [
    { name: 'from', label: 'From', value: from },
    { name: 'to', label: 'To', value: to },
  ];

  return (
    <Form
      key={`${from}_${to}`}
      action="/attendance"
      role="search"
      className="grid grid-cols-2 items-end gap-3 md:flex md:flex-wrap"
    >
      {days.map(({ name, label, value }) => (
        <div key={name} className="flex min-w-0 flex-col gap-2 md:w-44">
          <Label htmlFor={`attendance-${name}`}>{label}</Label>
          <Input
            id={`attendance-${name}`}
            type="date"
            name={name}
            min={FIRST_ATTENDANCE_DAY}
            max={LAST_ATTENDANCE_DAY}
            defaultValue={value}
          />
        </div>
      ))}
      <Button type="submit" variant="secondary" className="max-md:col-span-2">
        Show visits
      </Button>
      {(from || to) && (
        <Button asChild variant="ghost" className="max-md:col-span-2">
          <Link href="/attendance">Clear filters</Link>
        </Button>
      )}
    </Form>
  );
};

export default CustomAttendanceFilters;
