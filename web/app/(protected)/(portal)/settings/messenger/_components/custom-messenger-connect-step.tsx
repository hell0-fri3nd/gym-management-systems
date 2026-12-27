'use client';

import { Link2 } from 'lucide-react';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useZodForm } from '@/hooks/use-zod-form';
import type { ActionFailure } from '@/types/action';
import { type MessengerConnectForm, messengerConnectFormSchema } from '@/types/messenger';

import CustomMessengerPanel from './custom-messenger-panel';

type CustomMessengerConnectStepProps = {
  failure: ActionFailure | null;
  isPending: boolean;
  shouldFocus: boolean;
  onConnect: (page: MessengerConnectForm) => void;
};

const CustomMessengerConnectStep = ({
  failure,
  isPending,
  shouldFocus,
  onConnect,
}: CustomMessengerConnectStepProps) => {
  const { errors, getInputProps, handleSubmit } = useZodForm(messengerConnectFormSchema, {
    page_id: '',
    page_name: '',
    token_reference: '',
  });
  const serverErrors = failure?.fieldErrors;

  return (
    <form noValidate onSubmit={handleSubmit((page) => onConnect(page))}>
      <CustomMessengerPanel
        title="Connect the gym’s Facebook Page"
        description="The bot has answers to simple questions, like prices, opening hours and how busy it is. Anything else goes to staff."
        shouldFocus={shouldFocus}
        actions={
          <Button type="submit" disabled={isPending}>
            <Link2 aria-hidden="true" />
            {isPending ? 'Saving…' : 'Connect Page'}
          </Button>
        }
      >
        <CustomField
          id="messenger-page-id"
          label="Page ID"
          hint="In Facebook, open the Page, then About, then Page transparency."
          error={errors.page_id ?? serverErrors?.page_id}
        >
          <Input {...getInputProps('page_id')} inputMode="numeric" autoComplete="off" className="bg-background!" />
        </CustomField>
        <CustomField id="messenger-page-name" label="Page name" error={errors.page_name ?? serverErrors?.page_name}>
          <Input {...getInputProps('page_name')} autoComplete="off" className="bg-background!" />
        </CustomField>
        <CustomField
          id="messenger-token-reference"
          label="Where the Page token is kept"
          hint="The name it has in the gym’s secret store, like gym/messenger-token. Never paste the token itself."
          error={errors.token_reference ?? serverErrors?.token_reference}
        >
          <Input
            {...getInputProps('token_reference')}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            className="bg-background!"
          />
        </CustomField>
        <p className="text-sm text-muted-foreground">
          This saves the Page’s details here. It does not sign in to Facebook or check them there, and replies are not
          sent to Facebook yet.
        </p>
        {failure && <CustomFormMessage message={failure.error} />}
      </CustomMessengerPanel>
    </form>
  );
};

export default CustomMessengerConnectStep;
