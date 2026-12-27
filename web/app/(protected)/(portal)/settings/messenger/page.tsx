import type { Metadata } from 'next';

import CustomSettingsHeader from '@/components/custom/custom-settings-header';
import { messengerData } from '@/data/messenger';
import { requireRole } from '@/lib/session';

import CustomMessengerActivity from './_components/custom-messenger-activity';
import CustomMessengerManager from './_components/custom-messenger-manager';

export const metadata: Metadata = { title: 'Facebook Messenger' };

const MessengerPage = async () => {
  await requireRole('/settings/messenger');

  const [page, settings, activity, testRules] = await Promise.all([
    messengerData.getPage(),
    messengerData.getSettings(),
    messengerData.getActivity(),
    messengerData.listTestRules(),
  ]);

  return (
    <>
      <CustomSettingsHeader activeTab="messenger" />
      <CustomMessengerManager
        page={page}
        initialSettings={settings}
        waiting={activity.waiting}
        testRules={testRules}
      >
        <CustomMessengerActivity activity={activity} />
      </CustomMessengerManager>
    </>
  );
};

export default MessengerPage;
