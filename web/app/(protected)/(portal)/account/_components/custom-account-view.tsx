import CustomPageHeader from '@/components/custom/custom-page-header';
import { Separator } from '@/components/ui/separator';
import { formatRoles, type Role } from '@/lib/navigation';
import type { Profile } from '@/types/account';

import CustomDeviceList from './custom-device-list';
import CustomPasswordForm from './custom-password-form';
import CustomPinSection from './custom-pin-section';
import CustomProfileForm from './custom-profile-form';

type CustomAccountViewProps = {
  profile: Profile;
  roles: Role[];
  hasPin: boolean;
};

const CustomAccountView = ({ profile, roles, hasPin }: CustomAccountViewProps) => {
  const roleLabel = formatRoles(roles);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10">
      <CustomPageHeader title="Your account" description={`${profile.full_name}, ${roleLabel}. Contact number and devices are sample data.`} />
      <CustomProfileForm profile={profile} roleLabel={roleLabel} />
      <Separator />
      <CustomPasswordForm />
      <Separator />
      <CustomPinSection hasPin={hasPin} />
      <Separator />
      <CustomDeviceList devices={profile.devices} />
    </div>
  );
};

export default CustomAccountView;
