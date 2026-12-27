import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Switch } from '@/components/ui/switch';
import { formatShortDate } from '@/lib/format';
import type { MessengerPage, MessengerSettings, MessengerWaiting } from '@/types/messenger';

import type { SetupStep } from '../_lib/use-messenger-setup';

import CustomMessengerBotSettings from './custom-messenger-bot-settings';
import CustomMessengerDisconnect from './custom-messenger-disconnect';
import CustomMessengerPageRow from './custom-messenger-page-row';
import CustomMessengerWaiting from './custom-messenger-waiting';

type CustomMessengerOverviewProps = {
  page: MessengerPage;
  settings: MessengerSettings;
  waiting: MessengerWaiting[];
  isOn: boolean;
  testedOn?: string;
  onToggle: (isOn: boolean) => void;
  onEdit: (step: SetupStep) => void;
  onDisconnect: () => void;
  children: ReactNode;
};

const CustomMessengerOverview = ({
  page,
  settings,
  waiting,
  isOn,
  testedOn,
  onToggle,
  onEdit,
  onDisconnect,
  children,
}: CustomMessengerOverviewProps) => (
  <div className="flex w-full max-w-3xl flex-col gap-8">
    <CustomPanel>
      <CustomMessengerPageRow
        name={page.name}
        description={`Facebook Page. Last message ${page.last_message_label}.`}
        status="Receiving messages"
      />
      <div className="flex items-center justify-between gap-4 border-t border-foreground/10 pt-4">
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <label htmlFor="messenger-on" className="font-medium">
            {isOn ? 'Bot is on' : 'Bot is off'}
          </label>
          <p id="messenger-on-hint" className="text-muted-foreground">
            {isOn
              ? 'Turn off to let staff answer everything from the Facebook Page inbox.'
              : 'Staff answer everything from the Facebook Page inbox.'}
          </p>
        </div>
        <Switch id="messenger-on" aria-describedby="messenger-on-hint" checked={isOn} onCheckedChange={onToggle} />
      </div>
    </CustomPanel>
    <CustomMessengerWaiting waiting={waiting} />
    {children}
    <CustomMessengerBotSettings settings={settings} testedOn={testedOn} onEdit={onEdit} />
    <details className="group border-t pt-6">
      <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-3 rounded-lg text-sm font-medium [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
        Technical details
      </summary>
      <CustomDetailList
        className="mt-3"
        items={[
          { label: 'Connected Page', value: page.name },
          { label: 'Connected on', value: formatShortDate(page.connected_on) },
          { label: 'Connection', value: 'Sample data, not linked to Facebook' },
        ]}
      />
    </details>
    <CustomMessengerDisconnect pageName={page.name} onDisconnect={onDisconnect} />
  </div>
);

export default CustomMessengerOverview;
