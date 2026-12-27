import CustomPageHeader from '@/components/custom/custom-page-header';
import { Separator } from '@/components/ui/separator';
import { SAMPLE_USERS } from '@/lib/navigation';
import type { Profile } from '@/types/account';

import CustomDeviceList from './custom-device-list';
import CustomPasswordForm from './custom-password-form';
import CustomPinSection from './custom-pin-section';
import CustomProfileForm from './custom-profile-form';

type CustomAccountViewProps = {
  profile: Profile;
};

const CustomAccountView = ({ profile }: CustomAccountViewProps) => {
  const roleLabel = SAMPLE_USERS[profile.role].label;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10">
      <CustomPageHeader title="Your account" description={`${profile.full_name}, ${roleLabel}.`} />
      <CustomProfileForm profile={profile} roleLabel={roleLabel} />
      <Separator />
      <CustomPasswordForm />
      <Separator />
      {profile.role === 'staff' && (
        <>
          <CustomPinSection />
          <Separator />
        </>
      )}
      <CustomDeviceList devices={profile.devices} />
    </div>
  );
};

export default CustomAccountView;
