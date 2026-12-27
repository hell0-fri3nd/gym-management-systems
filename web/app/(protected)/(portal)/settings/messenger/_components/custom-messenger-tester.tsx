'use client';

import { useState, useTransition } from 'react';
import { Info } from 'lucide-react';
import { toast } from 'sonner';

import { testMessengerBot } from '@/actions/messenger';
import { Button } from '@/components/ui/button';
import { type MessengerTestResult, type MessengerTopic, messengerTopicSchema } from '@/types/messenger';

import { TOPIC_LABELS } from '../_lib/messenger-options';

type CustomMessengerTesterProps = {
  firstMessage: string;
};

type Exchange = MessengerTestResult & { id: number; topic: MessengerTopic };

const BOT_BUBBLE = 'w-fit max-w-md rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 whitespace-pre-wrap wrap-anywhere';

const CustomMessengerTester = ({ firstMessage }: CustomMessengerTesterProps) => {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [isAsking, startAsking] = useTransition();

  const ask = (topic: MessengerTopic) =>
    startAsking(async () => {
      const result = await testMessengerBot(topic);

      if (!result.ok) {
        toast.error("Couldn't test the bot", { description: result.error, duration: Infinity });
        return;
      }

      setExchanges((current) => [...current, { id: current.length, topic, ...result.data }]);
    });

  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Try a topic</h3>
        <div className="flex flex-wrap gap-2">
          {messengerTopicSchema.options.map((topic) => (
            <Button
              key={topic}
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full font-normal"
              disabled={isAsking}
              onClick={() => ask(topic)}
            >
              {TOPIC_LABELS[topic]}
            </Button>
          ))}
        </div>
      </div>
      <div
        role="log"
        aria-label="Test conversation"
        aria-busy={isAsking}
        className="flex flex-col gap-4 rounded-xl border bg-background p-4 text-sm"
      >
        <p className={BOT_BUBBLE}>{firstMessage}</p>
        {exchanges.map(({ id, topic, reply, is_handed_to_staff: isHandedToStaff }) => (
          <div key={id} className="flex flex-col gap-4">
            <p className="ml-auto w-fit max-w-md rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 wrap-anywhere text-primary-foreground">
              {TOPIC_LABELS[topic]}
            </p>
            <p className={BOT_BUBBLE}>{reply}</p>
            {isHandedToStaff && (
              <p className="flex items-center justify-center gap-2 text-muted-foreground">
                <Info aria-hidden="true" className="size-4 shrink-0" />
                Handed to staff
              </p>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default CustomMessengerTester;
