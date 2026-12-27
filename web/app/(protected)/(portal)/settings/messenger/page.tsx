import type { Metadata } from 'next';

import CustomPageHeader from '@/components/custom/custom-page-header';
import { messengerData } from '@/data/messenger';
import { getGymToday } from '@/lib/clock';
import { requireRole } from '@/lib/session';

import CustomMessengerActivity from './_components/custom-messenger-activity';
import CustomMessengerManager from './_components/custom-messenger-manager';
import CustomMessengerWaiting from './_components/custom-messenger-waiting';
import { readActivity } from './_lib/messenger-activity';

export const metadata: Metadata = { title: 'Facebook Messenger' };

const MessengerPage = async () => {
  await requireRole('/settings/messenger');

  const connection = await messengerData.getConnection();
  const activity = connection?.is_connected ? await readActivity(getGymToday()) : null;

  return (
    <>
      <CustomPageHeader title="Facebook Messenger" description="Only the Admin sees this." />
      <CustomMessengerManager connection={connection} lastMessageLabel={activity?.lastMessageLabel ?? null}>
        {connection && activity?.waiting && (
          <CustomMessengerWaiting waiting={activity.waiting} pageId={connection.page_id} />
        )}
        {activity && <CustomMessengerActivity activity={activity} />}
      </CustomMessengerManager>
    </>
  );
};

export default MessengerPage;
