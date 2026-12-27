import { MessageCircle } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomSection from '@/components/custom/custom-section';
import CustomStatusBadge from '@/components/custom/custom-status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { MessengerActivity, MessengerConversation } from '@/types/messenger';

type CustomMessengerActivityProps = {
  activity: MessengerActivity;
};

const HANDLED_BY = {
  bot: { tone: 'neutral', label: 'Bot' },
  staff: { tone: 'active', label: 'Staff replied' },
} as const satisfies Record<MessengerConversation['handled_by'], { tone: 'neutral' | 'active'; label: string }>;

const CustomMessengerActivity = ({ activity }: CustomMessengerActivityProps) => {
  const { conversations, conversation_count: total, bot_answered_count: answered } = activity;

  if (conversations.length === 0) {
    return (
      <CustomSection title="Today">
        <CustomEmptyState icon={MessageCircle} title="No conversations yet" hint="New messages show up here." />
      </CustomSection>
    );
  }

  return (
    <CustomSection title="Today" action={`${total} conversations, ${answered} answered by the bot`}>
      <div className="hidden border-b lg:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-0 text-muted-foreground">When</TableHead>
              <TableHead className="text-muted-foreground">Person</TableHead>
              <TableHead className="text-muted-foreground">Asked about</TableHead>
              <TableHead className="pr-0 text-right text-muted-foreground">Handled by</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {conversations.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="py-3 pl-0 tabular-nums">{item.time_label}</TableCell>
                <TableCell>{item.person}</TableCell>
                <TableCell className="whitespace-normal">{item.topic}</TableCell>
                <TableCell className="pr-0 text-right">
                  <CustomStatusBadge appearance="plain" {...HANDLED_BY[item.handled_by]} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col divide-y border-b text-sm lg:hidden">
        {conversations.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 py-4 first:pt-0">
            <p className="tabular-nums">{item.time_label}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Person</dt>
                <dd>{item.person}</dd>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Asked about</dt>
                <dd>{item.topic}</dd>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">Handled by</dt>
                <dd>
                  <CustomStatusBadge appearance="plain" {...HANDLED_BY[item.handled_by]} />
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">Only first names show here. Full conversations stay in Facebook.</p>
    </CustomSection>
  );
};

export default CustomMessengerActivity;
