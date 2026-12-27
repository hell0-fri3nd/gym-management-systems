'use client';

import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { MessengerWaiting } from '@/types/messenger';

type CustomMessengerWaitingProps = {
  waiting: MessengerWaiting[];
};

const CustomMessengerWaiting = ({ waiting }: CustomMessengerWaitingProps) => {
  const first = waiting.at(0);

  if (!first) return null;

  const handleOpen = () =>
    toast.info('No Facebook inbox to open', { description: 'This is a sample Page, not linked to Facebook yet.' });

  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-muted p-5 md:flex-row md:items-center md:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <MessageCircle aria-hidden="true" className="size-5 shrink-0 text-expiring" />
        <div className="flex min-w-0 flex-col gap-0.5 text-sm">
          <h2 className="font-medium">
            {waiting.length === 1 ? '1 conversation needs a person' : `${waiting.length} conversations need a person`}
          </h2>
          <p className="text-muted-foreground">
            {first.person} asked about {first.topic}. {first.hours_left} hours left to reply.
          </p>
        </div>
      </div>
      <Button className="w-fit" onClick={handleOpen}>
        Open in Facebook
      </Button>
    </section>
  );
};

export default CustomMessengerWaiting;
