import type { Metadata } from 'next';

import CustomPager from '@/components/custom/custom-pager';
import { DEVICE_PAGE_SIZE, userData } from '@/data/user';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';
import { accountParamsSchema } from '@/types/account';

import CustomAccountView from './_components/custom-account-view';
import CustomDeviceList from './_components/custom-device-list';
import { toDevices } from './_lib/devices';

export const metadata: Metadata = { title: 'Your account' };

const AccountPage = async ({ searchParams }: PageProps<'/account'>) => {
  await requireRole('/account');

  const { page } = accountParamsSchema.parse(await searchParams);
  const [profile, devices] = await Promise.all([userData.getProfile(), userData.listDevices(page)]);

  return (
    <CustomAccountView profile={profile}>
      <CustomDeviceList devices={toDevices(devices, getGymToday())} hasOtherDevices={devices.total > 1}>
        <CustomPager
          label="Device pages"
          path="/account"
          page={page}
          size={DEVICE_PAGE_SIZE}
          total={devices.total}
        />
      </CustomDeviceList>
    </CustomAccountView>
  );
};

export default AccountPage;
