import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { renewMembership } from '@/actions/member';
import { addDays, formatShortDate } from '@/lib/format';
import { createStartDateSchema, type MembershipSale } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

import { describeFailure } from '../../../_lib/describe-failure';
import type { RenewalMember } from './renewal-member';

export type Renewed = {
  sale: MembershipSale;
  packageName: string;
  startsOn: string;
  method: PaymentMethod;
  isActiveAgain: boolean;
  canCheckIn: boolean;
};

type RenewalOptions = {
  member: RenewalMember;
  packages: Package[];
  lastPackageId?: string;
  earliestStart: string;
  today: string;
};

export const useRenewal = ({ member, packages, lastPackageId, earliestStart, today }: RenewalOptions) => {
  const [step, setStep] = useState(1);
  const [packageId, setPackageId] = useState(lastPackageId);
  const [startsOn, setStartsOn] = useState(earliestStart);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [error, setError] = useState<string>();
  const [renewed, setRenewed] = useState<Renewed>();
  const [isSaving, startSaving] = useTransition();

  const selectedPackage = packages.find((option) => option.id === packageId) ?? packages.at(0);
  const startDate = createStartDateSchema(
    earliestStart,
    `Choose ${formatShortDate(earliestStart)} or later.`,
  ).safeParse(startsOn);
  const endsOn = startDate.success && selectedPackage ? addDays(startsOn, selectedPackage.length - 1) : undefined;

  const goTo = (nextStep: number) => {
    setError(undefined);
    setStep(nextStep);
  };

  const record = () =>
    startSaving(async () => {
      if (!selectedPackage) return;

      const result = await renewMembership(member.id, { package_id: selectedPackage.id, method, starts_on: startsOn });

      if (!result.ok) {
        setError(describeFailure(result));
        return;
      }

      const { data: sale } = result;
      const packageName = selectedPackage.name;
      const isRunning = member.membership !== null && member.membership.status !== 'expired';
      const isActiveAgain = !isRunning && startsOn === today;

      setError(undefined);
      setRenewed({ sale, packageName, startsOn, method, isActiveAgain, canCheckIn: isRunning || isActiveAgain });
      toast.success('Membership renewed', {
        description: `${member.name}, ${packageName} until ${formatShortDate(sale.ends_on)}.`,
      });
    });

  return {
    step,
    goTo,
    selectedPackage,
    setPackageId,
    startsOn,
    setStartsOn,
    startsError: startDate.error?.issues.at(0)?.message,
    endsOn,
    method,
    setMethod,
    amountReceived,
    setAmountReceived,
    error,
    isSaving,
    record,
    renewed,
  };
};
