'use client';

import { type SubmitEvent, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { reserveSession } from '@/actions/coaching';
import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatShortWhen } from '@/lib/coaching-dates';
import type { TimeSlot } from '@/lib/coaching-slots';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type CoachClient, reservationSchema } from '@/types/coaching';

type CustomAddSessionFormProps = {
  coachId: string;
  slot: TimeSlot;
  clients: CoachClient[];
  onClose: () => void;
};

const CustomAddSessionForm = ({ coachId, slot, clients, onClose }: CustomAddSessionFormProps) => {
  const [clientId, setClientId] = useState('');
  const [type, setType] = useState('');
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();
  const client = clients.find(({ member_user_id }) => member_user_id === clientId);
  const errors = failure?.fieldErrors;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const input = reservationSchema.safeParse({
      coaching_pack_id: client?.coaching_pack_id ?? '',
      coach_user_id: coachId,
      starts_at: slot.starts_at,
      type,
    });

    if (!input.success) {
      setFailure({ ok: false, error: '', fieldErrors: getFieldErrors(input.error) });
      return;
    }

    startSaving(async () => {
      const result = await reserveSession(input.data);

      setFailure(result);

      if (result) return;

      onClose();
      toast.success('Session added', {
        description: `${client?.name}, ${formatShortWhen(slot.date, slot.start_time)}.`,
      });
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Select value={clientId} onValueChange={setClientId}>
        <CustomField id="session-client" label="Client" error={errors?.coaching_pack_id}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choose a client" />
          </SelectTrigger>
        </CustomField>
        <SelectContent position="popper">
          {clients.map(({ member_user_id: id, name, sessions_left: left, coaching_pack_id: packId }) => (
            <SelectItem key={id} value={id} disabled={!packId}>
              {name}, {packId ? `${left} left` : 'no sessions left'}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <CustomField id="session-type" label="Kind of session" hint="Like Strength or Mobility." error={errors?.type}>
        <Input value={type} maxLength={50} onChange={(event) => setType(event.target.value)} />
      </CustomField>
      <p className="rounded-xl bg-muted p-4 text-sm">This uses 1 of the client&apos;s sessions.</p>
      {failure?.error && <CustomFormMessage message={failure.error} />}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Adding…' : 'Add session'}
        </Button>
      </div>
    </form>
  );
};

export default CustomAddSessionForm;
