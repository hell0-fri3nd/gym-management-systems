import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { registerMember } from '@/actions/member';
import { addDays, formatPeso } from '@/lib/format';
import { createStartDateSchema, type MemberRegistration, type RegisteredMember } from '@/types/member';
import type { Package } from '@/types/package';
import type { PaymentMethod } from '@/types/payment-method';

import { describeFailure } from '../../_lib/describe-failure';

export type Registered = {
  member: RegisteredMember;
  packageName: string;
  startsOn: string;
  method: PaymentMethod;
  contactNumber: string;
};

const EMPTY_REGISTRATION: MemberRegistration = {
  name: '',
  contact_number: '',
  email: '',
  birth_date: '',
  emergency_contact_name: '',
  emergency_contact_number: '',
  has_consented: false,
};

export const useRegister = (packages: Package[], today: string) => {
  const [step, setStep] = useState(1);
  const [registration, setRegistration] = useState(EMPTY_REGISTRATION);
  const [packageId, setPackageId] = useState(packages.at(0)?.id ?? '');
  const [startsOn, setStartsOn] = useState(today);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [error, setError] = useState<string>();
  const [registered, setRegistered] = useState<Registered>();
  const [isSaving, startSaving] = useTransition();

  const selectedPackage = packages.find((option) => option.id === packageId);
  const startDate = createStartDateSchema(today, 'Choose today or later.').safeParse(startsOn);
  const endsOn = startDate.success && selectedPackage ? addDays(startsOn, selectedPackage.length - 1) : undefined;

  const goTo = (nextStep: number) => {
    setError(undefined);
    setStep(nextStep);
  };

  const record = () =>
    startSaving(async () => {
      if (!selectedPackage) return;

      const result = await registerMember({
        ...registration,
        package_id: selectedPackage.id,
        payment_method: method,
        starts_on: startsOn,
      });

      if (!result.ok) {
        setError(describeFailure(result));
        return;
      }

      const { data: member } = result;
      const packageName = selectedPackage.name;

      setError(undefined);
      setRegistered({ member, packageName, startsOn, method, contactNumber: registration.contact_number });
      toast.success('Payment recorded', {
        description: `${formatPeso(member.amount)} for ${packageName}, ${member.name}.`,
      });
    });

  return {
    step,
    goTo,
    registration,
    setRegistration,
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
    registered,
  };
};
