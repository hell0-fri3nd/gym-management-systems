'use client';

import { toast } from 'sonner';

import CustomField from '@/components/custom/custom-field';
import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatPhone } from '@/lib/format';
import { type Profile, profileInputSchema } from '@/types/account';

import { useZodForm } from '@/hooks/use-zod-form';
import CustomPhotoPicker from './custom-photo-picker';

type CustomProfileFormProps = {
  profile: Profile;
  roleLabel: string;
};

const CustomProfileForm = ({ profile, roleLabel }: CustomProfileFormProps) => {
  const { errors, getInputProps, handleSubmit } = useZodForm(profileInputSchema, {
    full_name: profile.full_name,
    contact_number: formatPhone(profile.contact_number),
    email: profile.email,
  });

  const handleValid = () => toast.success('Profile saved');

  return (
    <CustomSection title="Profile">
      <form noValidate onSubmit={handleSubmit(handleValid)} className="flex flex-col gap-6">
        <CustomPhotoPicker name={profile.full_name} />
        <CustomField id="profile-name" label="Full name" error={errors.full_name}>
          <Input {...getInputProps('full_name')} autoComplete="name" />
        </CustomField>
        <CustomField id="profile-contact" label="Contact number" error={errors.contact_number}>
          <Input {...getInputProps('contact_number')} type="tel" autoComplete="tel" />
        </CustomField>
        <CustomField id="profile-email" label="Email" error={errors.email}>
          <Input {...getInputProps('email')} type="email" autoComplete="email" />
        </CustomField>
        <dl className="flex flex-col gap-1.5 text-sm">
          <dt className="font-medium">Role</dt>
          <dd>{roleLabel}</dd>
          <dd className="text-xs text-muted-foreground">Only an Admin can change your role.</dd>
        </dl>
        <Button type="submit" className="w-full md:w-fit">
          Save profile
        </Button>
      </form>
    </CustomSection>
  );
};

export default CustomProfileForm;
