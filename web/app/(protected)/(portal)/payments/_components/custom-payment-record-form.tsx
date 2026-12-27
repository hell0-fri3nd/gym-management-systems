'use client';

import { type FormEvent, useId, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { recordPayment } from '@/actions/payment';
import CustomCashReceived from '@/components/custom/custom-cash-received';
import CustomChoiceCard from '@/components/custom/custom-choice-card';
import CustomCoachField from '@/components/custom/custom-coach-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import CustomPaymentMethod from '@/components/custom/custom-payment-method';
import { Button } from '@/components/ui/button';
import { RadioGroup } from '@/components/ui/radio-group';
import { formatDate, formatPeso } from '@/lib/format';
import type { CheckInMember } from '@/types/check-in';
import type { Coach } from '@/types/coaching';
import { createAmountReceivedSchema } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

const KIND_LABELS = { day_pass: 'Day pass', membership: 'Membership', coaching: 'Coaching pack' } as const;

type CustomPaymentRecordFormProps = {
  member: CheckInMember;
  packages: Package[];
  coaches: Coach[];
  onChangeMember: () => void;
  onRecorded: () => void;
};

const describePackage = ({ kind, length, unit }: Package) =>
  `${KIND_LABELS[kind]}, ${length} ${length === 1 ? unit.slice(0, -1) : unit}`;

const focusField = (form: HTMLFormElement, name: string) => {
  const field = form.elements.namedItem(name);

  if (field instanceof HTMLElement) field.focus();
};

const CustomPaymentRecordForm = ({
  member,
  packages,
  coaches,
  onChangeMember,
  onRecorded,
}: CustomPaymentRecordFormProps) => {
  const id = useId();
  const [packageId, setPackageId] = useState('');
  const [coachId, setCoachId] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  const selected = packages.find((item) => item.id === packageId);
  const needsCoach = selected?.kind === 'coaching';
  const coachError = hasSubmitted && needsCoach && !coachId ? 'Choose a coach.' : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setError(undefined);

    if (!selected) return;
    if (needsCoach && !coachId) return focusField(event.currentTarget, 'coach_user_id');
    if (method === 'cash' && !createAmountReceivedSchema(selected.price).safeParse(amountReceived).success) {
      return focusField(event.currentTarget, 'amount_received');
    }

    startSaving(async () => {
      const result = await recordPayment({
        member_user_id: member.id,
        package_id: selected.id,
        coach_user_id: needsCoach ? coachId : null,
        method,
      });

      if (!result.ok) {
        setError(Object.values(result.fieldErrors ?? {}).join(' ') || result.error);
        return;
      }

      const { amount, ends_on: endsOn } = result.data;
      const until = endsOn
        ? ` Membership until ${formatDate(endsOn, { month: 'long', day: 'numeric', year: 'numeric' })}.`
        : '';

      onRecorded();
      toast.success('Payment recorded', {
        description: `${formatPeso(amount)} from ${member.name} for ${selected.name}.${until}`,
      });
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-6">
      <div className="flex items-center justify-between gap-4 rounded-xl bg-muted p-4 text-sm">
        <div className="flex min-w-0 flex-col">
          <span className="font-medium wrap-anywhere">{member.name}</span>
          <span className="text-muted-foreground">{member.account_number}</span>
        </div>
        <Button type="button" variant="ghost" disabled={isSaving} onClick={onChangeMember}>
          Change member
        </Button>
      </div>
      <div className="flex flex-col gap-3">
        <p id={`${id}-package`} className="text-sm font-medium">
          Package
        </p>
        <RadioGroup aria-labelledby={`${id}-package`} value={packageId} onValueChange={setPackageId} className="gap-3">
          {packages.map((item) => (
            <CustomChoiceCard
              key={item.id}
              id={`${id}-${item.id}`}
              value={item.id}
              title={item.name}
              description={describePackage(item)}
              trailing={formatPeso(item.price)}
            />
          ))}
        </RadioGroup>
        {hasSubmitted && !selected && <CustomFormMessage message="Choose a package." />}
        {selected?.kind === 'membership' && (
          <p className="text-sm text-muted-foreground">
            It starts today, or the day after the current membership ends.
          </p>
        )}
      </div>
      {needsCoach && (
        <CustomCoachField label="Coach" coaches={coaches} value={coachId} onChange={setCoachId} error={coachError} />
      )}
      <CustomPaymentMethod value={method} onChange={setMethod} />
      {selected && method === 'cash' && (
        <CustomCashReceived
          total={selected.price}
          value={amountReceived}
          onChange={setAmountReceived}
          hasSubmitted={hasSubmitted}
        />
      )}
      {error && <CustomFormMessage message={error} />}
      <Button type="submit" disabled={isSaving}>
        {isSaving ? 'Recording…' : `Record ${selected ? formatPeso(selected.price) : 'payment'}`}
      </Button>
    </form>
  );
};

export default CustomPaymentRecordForm;
