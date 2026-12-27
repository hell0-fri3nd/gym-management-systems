'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { STAFF_ROLES, type StaffRole } from '@/types/account';

import { ROLE_DETAILS } from '../_lib/roles';

type CustomRoleOptionsProps = {
  roles: StaffRole[];
  lockedRole?: StaffRole;
  note?: string;
  error?: string;
  onChange: (roles: StaffRole[]) => void;
};

const CustomRoleOptions = ({ roles, lockedRole, note, error, onChange }: CustomRoleOptionsProps) => {
  const handleToggle = (role: StaffRole) =>
    onChange(STAFF_ROLES.filter((item) => (item === role ? !roles.includes(item) : roles.includes(item))));

  return (
    <fieldset aria-describedby={error ? 'account-roles-error' : undefined} className="flex flex-col gap-2">
      <legend className="mb-2 text-sm leading-none font-medium">Role</legend>
      {STAFF_ROLES.map((role) => (
        <label
          key={role}
          htmlFor={`account-role-${role}`}
          className="flex min-h-11 cursor-pointer items-center gap-4 rounded-xl border-2 border-transparent bg-muted p-4 text-sm has-data-[state=checked]:border-primary has-data-[state=checked]:bg-background"
        >
          <Checkbox
            id={`account-role-${role}`}
            checked={roles.includes(role)}
            disabled={role === lockedRole}
            aria-invalid={error ? true : undefined}
            onCheckedChange={() => handleToggle(role)}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-medium">{ROLE_DETAILS[role].label}</span>
            <span className="text-muted-foreground">{ROLE_DETAILS[role].description}</span>
          </span>
        </label>
      ))}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
      {error && (
        <p id="account-roles-error" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
};

export default CustomRoleOptions;
