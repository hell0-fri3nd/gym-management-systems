import { type FormEvent, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { sellCoachingPack } from '@/actions/coaching-pack';
import { formatPeso } from '@/lib/format';
import { getFieldErrors } from '@/lib/validation';
import type { Coach } from '@/types/coaching';
import { packSaleInputSchema } from '@/types/coaching-pack';
import { createAmountReceivedSchema } from '@/types/member';
import type { PaymentMethod } from '@/types/payment-method';

import { describeFailure } from '../../_lib/describe-failure';
import { focusFirstError } from '../../_lib/focus-first-error';
import { formatSessions, type PackBuyer, type PackOption } from './pack-sale';

type PackSaleOptions = {
  member: PackBuyer;
  packages: PackOption[];
  coaches: Coach[];
  onSold: () => void;
};

export const usePackSale = ({ member, packages, coaches, onSold }: PackSaleOptions) => {
  const [packageId, setPackageId] = useState(packages.at(0)?.id ?? '');
  const [coachId, setCoachId] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  const selectedPackage = packages.find(({ id }) => id === packageId);
  const coach = coaches.find(({ id }) => id === coachId);
  const total = selectedPackage?.price ?? '0.00';
  const input = packSaleInputSchema.safeParse({ package_id: packageId, coach_user_id: coachId, method });
  const errors: Record<string, string> = input.success ? {} : getFieldErrors(input.error);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setError(undefined);

    if (!input.success) {
      focusFirstError(event.currentTarget, errors);
      return;
    }

    if (method === 'cash' && !createAmountReceivedSchema(total).safeParse(amountReceived).success) {
      const field = event.currentTarget.elements.namedItem('amount_received');
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    startSaving(async () => {
      const result = await sellCoachingPack(member.id, input.data);

      if (!result.ok) {
        setError(describeFailure(result));
        return;
      }

      onSold();
      toast.success('Coaching pack sold', {
        description: `${member.name}, ${formatSessions(selectedPackage?.length ?? 0)} with ${coach?.name}. ${formatPeso(result.data.amount)} paid.`,
      });
    });
  };

  return {
    packageId,
    setPackageId,
    selectedPackage,
    coachId,
    setCoachId,
    coach,
    coachError: hasSubmitted ? errors.coach_user_id : undefined,
    method,
    setMethod,
    amountReceived,
    setAmountReceived,
    total,
    hasSubmitted,
    error,
    isSaving,
    handleSubmit,
  };
};
