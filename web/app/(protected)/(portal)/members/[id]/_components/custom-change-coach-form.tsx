'use client';

import { type FormEvent, useState, useTransition } from 'react';
import { toast } from 'sonner';

import { changePackCoach } from '@/actions/coaching-pack';
import CustomCoachField from '@/components/custom/custom-coach-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { getFieldErrors } from '@/lib/validation';
import type { Coach } from '@/types/coaching';
import { packCoachInputSchema } from '@/types/coaching-pack';
import type { MemberPack } from '@/types/member';

import { describeFailure } from '../../_lib/describe-failure';
import { focusFirstError } from '../../_lib/focus-first-error';

type CustomChangeCoachFormProps = {
  pack: Pick<MemberPack, 'id' | 'package_name'>;
  coaches: Coach[];
  onChanged: () => void;
};

const CustomChangeCoachForm = ({ pack, coaches, onChanged }: CustomChangeCoachFormProps) => {
  const [coachId, setCoachId] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState<string>();
  const [isSaving, startSaving] = useTransition();

  const input = packCoachInputSchema.safeParse({ coach_user_id: coachId });
  const errors: Record<string, string> = input.success ? {} : getFieldErrors(input.error);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setError(undefined);

    if (!input.success) {
      focusFirstError(event.currentTarget, errors);
      return;
    }

    startSaving(async () => {
      const result = await changePackCoach(pack.id, input.data);

      if (!result.ok) {
        setError(describeFailure(result));
        return;
      }

      onChanged();
      toast.success('Coach changed', {
        description: `${pack.package_name} is now with ${result.data.coach_name ?? 'the new coach'}.`,
      });
    });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-6">
      <CustomCoachField
        label="New coach"
        coaches={coaches}
        value={coachId}
        onChange={setCoachId}
        error={hasSubmitted ? errors.coach_user_id : undefined}
      />
      {error && <CustomFormMessage message={error} />}
      <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Changing…' : 'Change coach'}
        </Button>
      </div>
    </form>
  );
};

export default CustomChangeCoachForm;
