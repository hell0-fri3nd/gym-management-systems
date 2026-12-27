import { Bell } from 'lucide-react';

import CustomPanel from '@/components/custom/custom-panel';
import type { ReminderSampleMember } from '@/types/reminder';

import { describeLength, fillMessage, formatEndDate } from '../_lib/reminder-message';

type CustomReminderPreviewProps = {
  message: string;
  member: ReminderSampleMember;
};

const CustomReminderPreview = ({ message, member }: CustomReminderPreviewProps) => {
  const filledMessage = fillMessage(message.trim(), member);

  return (
    <>
      <CustomPanel>
        <h2 className="text-sm font-medium">Preview</h2>
        <p className="w-fit max-w-sm rounded-2xl rounded-bl-sm bg-background px-4 py-3 text-sm whitespace-pre-wrap wrap-anywhere">
          {filledMessage || 'Your message shows here.'}
        </p>
        <p className="text-sm text-muted-foreground tabular-nums">{describeLength(filledMessage)}</p>
      </CustomPanel>
      <CustomPanel>
        <h2 className="text-sm font-medium">In the app</h2>
        <div className="flex gap-3 rounded-xl bg-background p-4 text-sm">
          <Bell aria-hidden="true" className="size-5 shrink-0" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-medium">Your membership ends in {member.days_left} days</p>
            <p className="text-muted-foreground">
              {member.package_name}, until {formatEndDate(member.end_date)}. Renew at the front desk with cash or GCash.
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
