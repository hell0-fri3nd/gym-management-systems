import { Bell } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import type { ReminderSample } from '@/types/reminder';

import { describeLength, fillMessage, formatEndDate } from '../_lib/reminder-message';

type CustomReminderPreviewProps = {
  message: string;
  sample: ReminderSample;
};

const CustomReminderPreview = ({ message, sample }: CustomReminderPreviewProps) => {
  const filledMessage = fillMessage(message.trim(), sample);

  return (
    <>
      <CustomPanel>
        <h2 className="text-sm font-medium">Preview</h2>
        <p className="w-fit max-w-sm rounded-2xl rounded-bl-sm bg-background px-4 py-3 text-sm whitespace-pre-wrap wrap-anywhere">
          {filledMessage || 'Your message shows here.'}
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">{describeLength(filledMessage)}</p>
        <p className="text-sm text-muted-foreground">
          Filled in like the test: your name, a {sample.package_name} package, ending a week from today.
        </p>
      </CustomPanel>
      <CustomPanel>
        <h2 className="text-sm font-medium">In the app</h2>
        <div className="flex gap-3 rounded-xl bg-background p-4 text-sm">
          <Bell aria-hidden="true" className="size-5 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-medium">Your membership ends on {formatEndDate(sample.ends_on)}</p>
            <p className="text-muted-foreground">
              {sample.package_name}. Renew at the front desk with cash or GCash.
            </p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Shows on the member&apos;s home screen until they renew or close it. Phone notifications need the app added to
          the home screen.
        </p>
      </CustomPanel>
    </>
  );
};

export default CustomReminderPreview;
