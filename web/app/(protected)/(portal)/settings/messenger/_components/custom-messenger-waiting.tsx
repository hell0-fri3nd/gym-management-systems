import { MessageCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

import type { MessengerWaiting } from '../_lib/messenger-activity';

type CustomMessengerWaitingProps = {
  waiting: MessengerWaiting;
  pageId: string;
};

const INBOX_URL = 'https://business.facebook.com/latest/inbox/all';

const describeTimeLeft = (hoursLeft: number) =>
  hoursLeft > 0
    ? `The 24-hour reply window has ${hoursLeft} ${hoursLeft === 1 ? 'hour' : 'hours'} left.`
    : 'The 24-hour reply window is over or about to end.';

const CustomMessengerWaiting = ({ waiting, pageId }: CustomMessengerWaitingProps) => (
  <section className="flex flex-col gap-4 rounded-2xl border bg-muted p-5 md:flex-row md:items-center md:justify-between">
    <div className="flex min-w-0 items-center gap-4">
      <MessageCircle aria-hidden="true" className="size-5 shrink-0 text-expiring" />
      <div className="flex min-w-0 flex-col gap-0.5 text-sm">
        <h2 className="font-medium">
          {waiting.count === 1 ? '1 conversation needs a person' : `${waiting.count} conversations need a person`}
        </h2>
        <p className="text-muted-foreground">
          {waiting.first_name} wrote on {waiting.time_label}
          {waiting.topic && ` about ${waiting.topic}`}. {describeTimeLeft(waiting.hours_left)}
        </p>
      </div>
    </div>
    <Button asChild className="w-fit">
      <a href={`${INBOX_URL}?asset_id=${encodeURIComponent(pageId)}`} target="_blank" rel="noopener noreferrer">
        Open in Facebook
      </a>
    </Button>
  </section>
);

export default CustomMessengerWaiting;
