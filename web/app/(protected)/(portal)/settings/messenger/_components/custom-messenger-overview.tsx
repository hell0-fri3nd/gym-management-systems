import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import CustomDetailList from '@/components/custom/custom-detail-list';
import CustomPanel from '@/components/custom/custom-panel';
import { Switch } from '@/components/ui/switch';
import type { ActionFailure } from '@/types/action';
import type { MessengerConnection } from '@/types/messenger';

import type { SetupStep } from '../_lib/use-messenger-setup';

import CustomMessengerBotSettings from './custom-messenger-bot-settings';
import CustomMessengerDisconnect from './custom-messenger-disconnect';
import CustomMessengerPageRow from './custom-messenger-page-row';

type CustomMessengerOverviewProps = {
  connection: MessengerConnection;
  lastMessageLabel: string | null;
  failure: ActionFailure | null;
  isPending: boolean;
  onToggle: (isEnabled: boolean) => void;
  onEdit: (step: SetupStep) => void;
  onDisconnect: (password: string) => void;
  onClearFailure: () => void;
  children: ReactNode;
};

const CustomMessengerOverview = ({
  connection,
  lastMessageLabel,
  failure,
  isPending,
  onToggle,
  onEdit,
  onDisconnect,
  onClearFailure,
  children,
}: CustomMessengerOverviewProps) => (
  <div className="flex w-full max-w-3xl flex-col gap-8">
    <CustomPanel>
      <CustomMessengerPageRow
        name={connection.page_name}
        description={lastMessageLabel ? `Facebook Page. Last message ${lastMessageLabel}.` : 'Facebook Page. No messages yet.'}
        status="Connected"
      />
      <div className="flex items-center justify-between gap-4 border-t border-foreground/10 pt-4">
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <label htmlFor="messenger-on" className="font-medium">
            {connection.is_enabled ? 'Bot is on' : 'Bot is off'}
          </label>
          <p id="messenger-on-hint" className="text-muted-foreground">
            {connection.is_enabled
              ? 'Replies are not sent to Facebook yet, so staff still answer from the Page inbox.'
              : 'Staff answer everything from the Facebook Page inbox.'}
          </p>
        </div>
        <Switch
          id="messenger-on"
          aria-describedby="messenger-on-hint"
          checked={connection.is_enabled}
          disabled={isPending}
          onCheckedChange={onToggle}
        />
      </div>
    </CustomPanel>
    {children}
    <CustomMessengerBotSettings connection={connection} onEdit={onEdit} />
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
          { label: 'Connected Page', value: connection.page_name },
          { label: 'Page ID', value: connection.page_id },
        ]}
      />
    </details>
    <CustomMessengerDisconnect
      pageName={connection.page_name}
      failure={failure}
      isPending={isPending}
      onDisconnect={onDisconnect}
      onClearFailure={onClearFailure}
    />
  </div>
);

export default CustomMessengerOverview;
