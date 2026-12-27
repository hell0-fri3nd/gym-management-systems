import type { ReactNode } from 'react';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { Separator } from '@/components/ui/separator';
import { formatPhone } from '@/lib/format';
import { formatRoles } from '@/lib/navigation';
import type { Profile } from '@/types/account';

import CustomPasswordForm from './custom-password-form';
import CustomPinSection from './custom-pin-section';
import CustomProfileForm from './custom-profile-form';

type CustomAccountViewProps = {
  profile: Profile;
  children: ReactNode;
};

const CustomAccountView = ({ profile, children }: CustomAccountViewProps) => {
  const roleLabel = formatRoles(profile.roles);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10">
      <CustomPageHeader title="Your account" description={`${profile.name}, ${roleLabel}`} />
      <CustomProfileForm
        savedValues={{
          name: profile.name,
          contact_number: formatPhone(profile.contact_number),
          email: profile.email ?? '',
        }}
        roleLabel={roleLabel}
      />
      <Separator />
      <CustomPasswordForm />
      <Separator />
      <CustomPinSection hasPin={profile.has_pin} />
      <Separator />
      {children}
    </div>
  );
};

export default CustomAccountView;
