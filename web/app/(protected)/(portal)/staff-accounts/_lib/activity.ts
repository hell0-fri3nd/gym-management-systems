import { z } from 'zod';

import { formatDate, formatPeso } from '@/lib/format';
import { formatGymMoment } from '@/lib/gym-moment';
import type { ActivityEvent } from '@/types/account';

import { labelAction, toWords } from './activity-labels';

export type ActivityRow = {
  id: string;
  time_label: string;
  actor: string;
  action: string;
  details: string;
};

type Change = ActivityEvent['changes'][number];

const HIDDEN_FIELD = /(^currency$|_id$|_hash$)/;
const MONEY_FIELDS = ['amount', 'price'];
const FIELD_LABELS: Partial<Record<string, string>> = { is_active: 'Account on', is_enabled: 'Turned on', is_on_sale: 'On sale' };
const ACTOR_LABELS: Partial<Record<string, string>> = { system: 'System', anonymous: 'Not signed in' };

const textSchema = z.union([z.string(), z.number()]).transform(String);
const listSchema = z.array(textSchema);
const daySchema = z.iso.date();
const amountSchema = z.string().regex(/^\d+(\.\d+)?$/);

const formatText = (field: string, text: string) => {
  if (MONEY_FIELDS.includes(field) && amountSchema.safeParse(text).success) return formatPeso(text);
  if (daySchema.safeParse(text).success) return formatDate(text, { month: 'short', day: 'numeric', year: 'numeric' });

  return text.replace(/_/g, ' ');
};

const formatValue = (field: string, value: unknown): string => {
  if (typeof value === 'boolean') return value ? 'yes' : 'no';

  const list = listSchema.safeParse(value);

  if (list.success) return list.data.map((item) => formatText(field, item)).join(', ');

  const text = textSchema.safeParse(value);

  return text.success ? formatText(field, text.data) : '';
};

const describeChange = (action: string, { field, is_value_shown, before, after }: Change): string => {
  if (HIDDEN_FIELD.test(field)) return '';

  const label = FIELD_LABELS[field] ?? toWords(field);

  if (!is_value_shown) return action.endsWith('.update') ? `${label} changed` : '';

  const values = [formatValue(field, before), formatValue(field, after)].filter(Boolean);

  return values.length > 0 ? `${label}: ${values.join(' to ')}` : `${label} changed`;
};

const describeReason = (reason: string | null) => {
  if (!reason) return '';

  return /^[a-z_]+$/.test(reason) ? toWords(reason) : reason;
};

const describeDetails = ({ action, target_label, person_name, changes, reason }: ActivityEvent) =>
  [
    ...new Set([person_name, target_label]),
    ...changes.map((change) => describeChange(action, change)),
    describeReason(reason),
  ]
    .filter(Boolean)
    .join('. ');

export const toActivityRow = (event: ActivityEvent, today: string): ActivityRow => ({
  id: event.id,
  time_label: formatGymMoment(event.occurred_at, today),
  actor: event.actor.name ?? ACTOR_LABELS[event.actor.type] ?? 'Someone no longer here',
  action: labelAction(event),
  details: describeDetails(event),
});
