'use client';

import { type SubmitEvent, useState } from 'react';
import { Info, Send } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { MessengerSettings, MessengerTestRule } from '@/types/messenger';

import { getTestReply } from '../_lib/messenger-test-reply';

type CustomMessengerTesterProps = {
  settings: MessengerSettings;
  rules: MessengerTestRule[];
  onTest: () => void;
};

type Exchange = { id: number; question: string; reply: string; handoverReason?: string };

const SUGGESTIONS = [
  'How much is monthly?',
  'Open ba kayo sa Sunday?',
  'Is my membership active?',
  'I want a refund',
] as const;

const BOT_BUBBLE = 'w-fit max-w-md rounded-2xl rounded-bl-sm bg-muted px-4 py-2.5 whitespace-pre-wrap wrap-anywhere';

const CustomMessengerTester = ({ settings, rules, onTest }: CustomMessengerTesterProps) => {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [message, setMessage] = useState('');

  const ask = (question: string) => {
    const { text, handoverReason } = getTestReply(question, rules, settings);
    setExchanges((current) => [...current, { id: current.length, question, reply: text, handoverReason }]);
    onTest();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const question = message.trim();

    if (!question) return;

    ask(question);
    setMessage('');
  };

  return (
    <>
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Try these</h3>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full font-normal"
              onClick={() => ask(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-background p-4 text-sm">
        <div role="log" aria-label="Test conversation" className="flex flex-col gap-4">
          <p className={BOT_BUBBLE}>{settings.first_message}</p>
          {exchanges.map(({ id, question, reply, handoverReason }) => (
            <div key={id} className="flex flex-col gap-4">
              <p className="ml-auto w-fit max-w-md rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 wrap-anywhere text-primary-foreground">
                {question}
              </p>
              <p className={BOT_BUBBLE}>{reply}</p>
              {handoverReason && (
                <p className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Info aria-hidden="true" className="size-4 shrink-0" />
                  Handed to staff: {handoverReason}
                </p>
              )}
            </div>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            aria-label="Test message"
            placeholder="Type a test message"
            autoComplete="off"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button type="submit" variant="secondary" size="icon-lg" aria-label="Send test message">
                <Send aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Send test message</TooltipContent>
          </Tooltip>
        </form>
      </div>
    </>
  );
};

export default CustomMessengerTester;
