import { Link2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerConnectStepProps = {
  shouldFocus: boolean;
  onConnect: () => void;
};

const CustomMessengerConnectStep = ({ shouldFocus, onConnect }: CustomMessengerConnectStepProps) => (
  <CustomMessengerPanel
    title="Connect the gym’s Facebook Page"
    description="The bot answers simple questions on Messenger, like prices, opening hours and how busy it is. Anything else goes to staff."
    shouldFocus={shouldFocus}
    actions={
      <Button type="button" onClick={onConnect}>
        <Link2 aria-hidden="true" />
        Connect Facebook Page
      </Button>
    }
  >
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-4 text-sm">
      <h3 className="font-medium">You need</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>Admin access to the gym’s Facebook Page</li>
        <li>The Page’s Message button turned on</li>
      </ul>
    </div>
    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
      <p>
        A Facebook window opens. Sign in there and pick the gym’s Page. This system never sees your Facebook password.
      </p>
      <p>Sample data for now: no window opens, and a sample Page is connected.</p>
    </div>
  </CustomMessengerPanel>
);

export default CustomMessengerConnectStep;
