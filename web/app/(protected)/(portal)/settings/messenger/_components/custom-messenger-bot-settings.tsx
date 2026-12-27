import { Pencil } from 'lucide-react';

import CustomSection from '@/components/custom/custom-section';
import { Button } from '@/components/ui/button';
import { formatShortDate } from '@/lib/format';
import type { MessengerSettings } from '@/types/messenger';

import { ANSWER_OPTIONS, HANDOVER_OPTIONS, SCHEDULE_LABELS, summarize } from '../_lib/messenger-options';
import type { SetupStep } from '../_lib/use-messenger-setup';

type CustomMessengerBotSettingsProps = {
  settings: MessengerSettings;
  testedOn?: string;
  onEdit: (step: SetupStep) => void;
};

type SettingRow = { label: string; value: string; step: SetupStep };

const shorten = (message: string) => {
  const opening = /^.*?\bauto[\w-]*/i.exec(message)?.[0] ?? message;

  return opening.length < message.length ? `${opening}…` : message;
};

const CustomMessengerBotSettings = ({ settings, testedOn, onEdit }: CustomMessengerBotSettingsProps) => {
  const rows: SettingRow[] = [
    { label: 'What it answers', value: summarize(ANSWER_OPTIONS, settings.answers), step: 2 },
    { label: 'When staff take over', value: summarize(HANDOVER_OPTIONS, settings.handovers), step: 3 },
    { label: 'When it answers', value: SCHEDULE_LABELS[settings.schedule], step: 3 },
    { label: 'First message', value: shorten(settings.first_message), step: 3 },
    {
      label: 'Test the bot',
      value: testedOn ? `Last tested ${formatShortDate(testedOn)}` : 'Not tested yet',
      step: 4,
    },
  ];

  return (
    <CustomSection title="Bot settings">
      <ul className="flex flex-col divide-y border-b">
        {rows.map(({ label, value, step }) => (
          <li key={label} className="flex items-center justify-between gap-4 py-4 first:pt-0">
            <div className="flex min-w-0 flex-col gap-0.5 text-sm">
              <p className="font-medium">{label}</p>
              <p className="line-clamp-2 wrap-anywhere text-muted-foreground">{value}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onEdit(step)}>
              <Pencil aria-hidden="true" />
              Edit
              <span className="sr-only">{label}</span>
            </Button>
          </li>
        ))}
      </ul>
    </CustomSection>
  );
};

export default CustomMessengerBotSettings;
